import type {
    Day,
    Era,
    FirstWeekContainsDate,
    Locale,
    LocaleDayPeriod,
    LocaleWidth,
    LocalizeFnOptions,
    MatchFnResult,
    Month
} from "date-fns";
import * as locales from "date-fns/locale";
import { registerLocale } from "react-datepicker";
import { MXLocaleDates, MXSessionLocale } from "../../typings/global";

/**
 * This function takes format string and replace
 * single "d" and "M" with their "double" equivalent
 * Main purpose is to "fix" value formats accepted
 * by DateFilter input. Idea is that if format string is
 * uses short format (e.g d-M-yyyy) user should still
 * be able to type value with leading zeros "09-02-2002".
 *
 * Example:
 * "d/M/yyyy" -> "dd/MM/yyyy"
 *
 * @param formatString
 */
export function doubleMonthOrDayWhenSingle(formatString: string): string {
    return formatString.replaceAll(/d+|M+/g, m => (m.length > 1 ? m : m + m));
}

/**
 * Given a date formatter string replaces all uppercase 'E' to the lowercase 'e'
 * this function returns the same string with the above characters replaced.
 * Example: "YYww.E" returns "YYww.e"
 * @function dayOfWeekWhenUpperCase
 * @param {string} formatString The string used to find cases of uppercase E.
 * @return {string} The same string but with 'E' in lowercase ('e').
 *
 */
export function dayOfWeekWhenUpperCase(formatString: string): string {
    return formatString.replaceAll(/E/g, m => m.toLowerCase());
}

/**
 * Map current app date format to date picker date format(s).
 * @returns {string|string[]}
 */
export function pickerDateFormat(locale: MXSessionLocale): string | string[] {
    const {
        patterns: { date: appDateFormat }
    } = locale;
    let dateFormat: string | string[];
    // Replace with full patterns d -> dd, M -> MM
    dateFormat = doubleMonthOrDayWhenSingle(appDateFormat);
    // Replace Date format E to follow unicode standard (e...eeee)
    dateFormat = dayOfWeekWhenUpperCase(dateFormat);
    // Use multiple formats if formats are not equal
    return dateFormat === appDateFormat ? dateFormat : [dateFormat, appDateFormat];
}

interface DateFilterLocale {
    [key: string]: locales.Locale;
}

type NamesByWidth = Partial<Record<LocaleWidth, string[]>>;

interface NameOptions {
    width?: LocaleWidth;
    context?: unknown;
}

const DATE_NAME_COUNTS: Record<keyof MXLocaleDates, number> = {
    months: 12,
    shortMonths: 12,
    abbreviatedMonths: 12,
    abbreviatedShortMonths: 12,
    weekdays: 7,
    shortWeekdays: 7,
    eras: 2,
    dayPeriods: 2
};

/**
 * The runtime can append Unicode extensions to the tag (for example `ar-IQ-u-nu-latn`),
 * so match on language and region only.
 */
function findBuiltInLocale(languageTag: string): locales.Locale | undefined {
    const [language, region = ""] = languageTag.split("-");
    const builtIn = locales as DateFilterLocale;
    return builtIn[language + region] ?? builtIn[language];
}

/**
 * The session date names are internal runtime data, so check their shape before using them.
 */
function usableDateNames(dates: unknown): MXLocaleDates | undefined {
    if (typeof dates !== "object" || dates === null) {
        return undefined;
    }
    const record = dates as Record<string, unknown>;
    const valid = Object.entries(DATE_NAME_COUNTS).every(([key, count]) => {
        const names = record[key];
        return Array.isArray(names) && names.length === count && names.every(name => typeof name === "string");
    });
    return valid ? (dates as MXLocaleDates) : undefined;
}

function pickNames(
    values: NamesByWidth,
    formattingValues: NamesByWidth,
    options: NameOptions | undefined
): string[] | undefined {
    const namesByWidth = options?.context === "formatting" ? formattingValues : values;
    return namesByWidth[options?.width ?? "wide"];
}

/**
 * Matches the longest name at the start of the text, so a name that is a prefix of another
 * (for example "Jun" and "June") does not cut the longer one short.
 */
function matchName<Value extends number>(names: string[] | undefined, text: string): MatchFnResult<Value> | null {
    let match: { value: number; length: number } | undefined;
    names?.forEach((name, value) => {
        if (name.length > (match?.length ?? 0) && text.startsWith(name)) {
            match = { value, length: name.length };
        }
    });
    return match ? { value: match.value as Value, rest: text.slice(match.length) } : null;
}

function toFirstWeekContainsDate(minimalDaysInFirstWeek: number): FirstWeekContainsDate {
    return minimalDaysInFirstWeek >= 4 ? 4 : 1;
}

/**
 * Session settings always win over the date library's defaults: app developers set the
 * first day of the week in Studio Pro.
 */
function withSessionWeekOptions(base: Locale, sessionLocale: MXSessionLocale): Locale {
    const { minimalDaysInFirstWeek } = sessionLocale;
    return {
        ...base,
        code: sessionLocale.languageTag,
        options: {
            ...base.options,
            weekStartsOn: sessionLocale.firstDayOfWeek as Day,
            firstWeekContainsDate:
                minimalDaysInFirstWeek === undefined
                    ? base.options?.firstWeekContainsDate
                    : toFirstWeekContainsDate(minimalDaysInFirstWeek)
        }
    };
}

/**
 * Mirrors the Mendix client's own date-fns locale, so the calendar shows the same names as
 * the rest of the app. The client follows Java naming: `months` holds the standalone names
 * and `shortMonths` the formatting-context names.
 *
 * The weekday header asks for short and narrow day names. The session has no names that
 * short, and its short names do not fit the header cells, so those widths come from the
 * base locale.
 *
 * Typed text is parsed with the session names, so a value the input displays can be typed
 * back: the picker parses strictly and accepts only text that formats to the same value.
 */
function createSessionLocale(base: Locale, sessionLocale: MXSessionLocale, dates: MXLocaleDates): Locale {
    const months: NamesByWidth = { narrow: dates.months, abbreviated: dates.abbreviatedMonths, wide: dates.months };
    const formattingMonths: NamesByWidth = {
        narrow: dates.shortMonths,
        abbreviated: dates.abbreviatedShortMonths,
        wide: dates.shortMonths
    };
    const days: NamesByWidth = { abbreviated: dates.shortWeekdays, wide: dates.weekdays };
    const [am, pm] = dates.dayPeriods;

    return {
        ...withSessionWeekOptions(base, sessionLocale),
        localize: {
            ...base.localize,
            era: (era: Era) => dates.eras[era],
            month: (month: Month, options?: LocalizeFnOptions) =>
                pickNames(months, formattingMonths, options)?.[month] ?? base.localize.month(month, options),
            day: (day: Day, options?: LocalizeFnOptions) =>
                pickNames(days, days, options)?.[day] ?? base.localize.day(day, options),
            dayPeriod: (period: LocaleDayPeriod, options?: LocalizeFnOptions) => {
                if (period === "am") {
                    return am;
                }
                if (period === "pm") {
                    return pm;
                }
                return base.localize.dayPeriod(period, options);
            }
        },
        match: {
            ...base.match,
            month: (text, options) =>
                matchName<Month>(pickNames(months, formattingMonths, options), text) ?? base.match.month(text, options),
            day: (text, options) =>
                matchName<Day>(pickNames(days, days, options), text) ?? base.match.day(text, options)
        }
    };
}

/**
 * Registers the calendar locale under the session's language tag, replacing any locale
 * registered under that tag before.
 * @returns {string} registered locale.
 */
export function setupLocales(locale: MXSessionLocale): string {
    const { languageTag = "en-US" } = locale;
    const sessionLocale = { ...locale, languageTag };
    const base = findBuiltInLocale(languageTag) ?? locales.enUS;
    const dateNames = usableDateNames(locale.dates);

    registerLocale(
        languageTag,
        dateNames ? createSessionLocale(base, sessionLocale, dateNames) : withSessionWeekOptions(base, sessionLocale)
    );

    return languageTag;
}

export function getLocale(): MXSessionLocale {
    return window.mx
        ? window.mx.session.getConfig().locale
        : {
              languageTag: "en-US",
              code: "en_US",
              firstDayOfWeek: 0,
              patterns: {
                  date: "M/d/yyyy",
                  datetime: "M/d/yyyy, h:mm a",
                  time: "h:mm a"
              }
          };
}
