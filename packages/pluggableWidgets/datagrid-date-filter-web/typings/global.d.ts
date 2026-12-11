export interface MXLocalePatterns {
    date: string;
    datetime: string;
    time: string;
}

/**
 * Date names the runtime sends with the session locale. Not a public API: the shape can
 * change, and older runtimes may not send it.
 */
export interface MXLocaleDates {
    months: string[];
    shortMonths: string[];
    abbreviatedMonths: string[];
    abbreviatedShortMonths: string[];
    weekdays: string[];
    shortWeekdays: string[];
    eras: string[];
    dayPeriods: string[];
}

export interface MXSessionLocale {
    code: string;
    firstDayOfWeek: number;
    languageTag: string;
    patterns: MXLocalePatterns;
    minimalDaysInFirstWeek?: number;
    dates?: MXLocaleDates;
}

export interface MXSessionConfig {
    locale: MXSessionLocale;
}

export interface MXSession {
    getConfig(): MXSessionConfig;
}

export interface MXGlobalObject {
    session: MXSession;
}

declare global {
    interface Window {
        mx?: MXGlobalObject;
    }
}
