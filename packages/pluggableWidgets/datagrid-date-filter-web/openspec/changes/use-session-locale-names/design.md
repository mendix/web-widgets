## Context

`setupLocales` in `src/utils/date-utils.ts` maps the session `languageTag` to a `date-fns` locale export. It tries `ar-IQ` → `arIQ`, then `ar`. It registers the match with `react-datepicker` under the bare language (`ar`). If neither matches, it registers nothing and the picker uses its English default.

The Mendix client builds its own `date-fns` locale from the session locale. The builder is `createDateFnsLocale` in `appdev/client/src/localization/date-fns-locale.ts`, called once at startup from `startupLocalization(sessionData.locale, …)`. `mx.session.getConfig()` returns a clone of the same `sessionData`, so a widget sees the same input through `mx.session.getConfig().locale`.

The client's `LocaleConfig` type (`appdev/client/src/core/runtime/index.ts`) includes:

```ts
minimalDaysInFirstWeek: 1 | 7;
dates: {
    dayPeriods: readonly[(string, string)];
    eras: readonly[(string, string)];
    months: LocaleMonths; // 12
    shortMonths: LocaleMonths; // 12
    weekdays: LocaleDays; // 7, Sunday first
    shortWeekdays: LocaleDays; // 7, Sunday first
    abbreviatedMonths: LocaleMonths; // 12
    abbreviatedShortMonths: LocaleMonths; // 12
}
```

This shape is internal to the runtime. It is not a public API and can change.

## Goals / Non-Goals

**Goals**

- The calendar shows the same month and weekday names as the rest of the app.
- No crash and no regression when the session data is missing or has a different shape.
- A live e2e check that detects a change in the session shape.

**Non-Goals**

- Parsing typed month names with session names (see proposal, Out of scope).
- A shared helper for `date-time-picker-web`.
- Copying the client's full builder (268 lines, including a custom month matcher).

## Decisions

### D1. Override `localize` on top of a base `date-fns` locale

Build the locale as:

```
{
  ...base,                       // closest built-in locale, else enUS
  code: languageTag,
  options: { weekStartsOn: firstDayOfWeek, firstWeekContainsDate },
  localize: { ...base.localize, month, day, era, dayPeriod },  // from session.dates
  // match: unchanged from base
}
```

`react-datepicker` gets the header month, month dropdown and weekday row from `localize.month` and `localize.day`. Overriding `localize` fixes every name the user sees.

Alternative: port the full client builder, including `match`. Rejected for this change. It needs `date-fns/locale/_lib/*` imports, which are not public API. It also adds about 200 lines for a parsing case nobody reported.

### D2. Write small localize functions, not `buildLocalizeFn`

`buildLocalizeFn` lives under `date-fns/locale/_lib/`, a private path. Instead, each localize function picks a value array by `width` and `context` and indexes it.

Map the session arrays the same way the client does, so both produce the same output. The client follows Java naming, not `date-fns` naming:

| `date-fns` call              | Standalone context (`L`)  | Formatting context (`M`)       |
| ---------------------------- | ------------------------- | ------------------------------ |
| `month`, width `wide`        | `dates.months`            | `dates.shortMonths`            |
| `month`, width `abbreviated` | `dates.abbreviatedMonths` | `dates.abbreviatedShortMonths` |
| `month`, width `narrow`      | `dates.months`            | `dates.shortMonths`            |
| `day`, width `wide`          | `dates.weekdays`          | same                           |
| `day`, other widths          | `dates.shortWeekdays`     | same                           |
| `era`, all widths            | `dates.eras`              | same                           |
| `dayPeriod` am/pm            | `dates.dayPeriods[0/1]`   | same                           |

The `narrow` width reuses the full names on purpose; the client does the same.

### D3. First-week rule

`firstWeekContainsDate = minimalDaysInFirstWeek >= 4 ? 4 : 1`, as in the client. `weekStartsOn = firstDayOfWeek`. These options are set on every registered locale, including the fallback (D5).

The widget no longer passes `calendarStartDay` to the picker. When that prop is absent, `react-datepicker` takes the week start from the locale's `weekStartsOn`, so the separate prop was redundant. `dateFormat` stays: it comes from the session date pattern, not from the locale.

### D4. Session data always wins

A session has exactly one language, and the session locale is the source of truth. App developers can change locale settings in Studio Pro (for example the first day of the week), and the calendar must follow them. So the session's names and week settings always override the built-in `date-fns` locale's values, in the normal path and in the fallback.

The locale is registered under the session's `languageTag` and passed to the picker under the same key. Registering replaces any locale registered under that key before.

### D5. Validate, then fall back

Before building, check that `dates` exists and that every array the builder uses has the expected length: 12 months, 7 weekdays, 2 eras, 2 day periods. If any check fails, use the built-in locale for the names, still with the session's week settings (D4). With no built-in match, the base is `enUS`. The check is the guard against the internal shape changing in an older or newer runtime.

### D6. E2E reads the expected names from the live session

The e2e spec reads `mx.session.getConfig().locale.dates` in the page and compares it with the rendered calendar: the month dropdown options and the weekday header. Expected values come from the runtime, not from fixed strings in the test.

- If the runtime renames or moves the fields, the read fails or the builder falls back. The names then differ and the test fails. This meets the ticket's requirement.
- The test also asserts that the session names differ from the base `date-fns` names for the chosen language. Without this check, it could pass on a broken build that still shows `date-fns` names.

## Risks / Trade-offs

- **Older runtimes.** The widget supports Mendix 9.17 and up. Some of those runtimes may not send every `dates` field. D5 keeps them on today's behaviour. Unverified: which versions send which fields. Dump the session locale in a 10.24 app before implementing.
- **Typed month names.** In apps whose date pattern includes `MMM` or `MMMM`, the user may need to type the `date-fns` name, while the calendar shows the session name. Accepted. Not reported.
- **Drift from the client.** If the client changes its mapping, ours can differ. The e2e test catches a change in names, but not a change in mapping logic alone.

## Open Questions

- Which `ar-*` language does the e2e test project use? It needs one with no `date-fns` match and with session names that differ from `ar` (for example `ar-IQ`).
- Does the e2e environment (Mendix 11.15, React client) expose `window.mx.session.getConfig()`? The widget already depends on it, so it is likely, but check it.

## Findings During Implementation

- The appdev `version-lts/10.24` branch has the same `LocaleConfig.dates` fields and the same `createDateFnsLocale` mapping as main, so the customer's version sends what the widget reads.
- On Mendix 11.15 the runtime sends `languageTag` as `ar-IQ-u-nu-latn`. The built-in locale lookup matches on language and region only, so Unicode extensions do not break it. The locale is registered under the full tag as sent.
- The e2e test does not need a new page. It opens a browser context with locale `ar-IQ`, and the anonymous session picks the enabled `ar_IQ` language. Against the old code it fails with the reported symptom: the month dropdown shows أبريل where the session has نيسان.
- Open questions above are resolved: the e2e uses `ar_IQ`, and `window.mx.session.getConfig()` is available on the 11.15 React client.
