## 1. Verify the session shape

- [x] 1.1 In a Mendix 10.24 app with an Arabic language (for example `ar-IQ`), run `JSON.stringify(mx.session.getConfig().locale)` in the browser console. Record which `dates` fields exist and their lengths. Checked in source instead: the appdev `version-lts/10.24` branch has the same `LocaleConfig.dates` fields and the same `createDateFnsLocale` mapping as main.
- [x] 1.2 Do the same in the e2e environment (Mendix 11.15, React client). Confirm `window.mx.session.getConfig()` is available there. Confirmed by the e2e test on 11.15. The runtime sends the tag as `ar-IQ-u-nu-latn` (Unicode extension), so the built-in locale lookup now matches on language and region only.
- [x] 1.3 If a field from design D2 is missing in either version, update the design's mapping and fallback before continuing. No field is missing in 10.24 or main.

## 2. Types

- [x] 2.1 In `typings/global.d.ts`, add an optional `minimalDaysInFirstWeek: number` and an optional `dates` object (`months`, `shortMonths`, `abbreviatedMonths`, `abbreviatedShortMonths`, `weekdays`, `shortWeekdays`, `eras`, `dayPeriods`) to `MXSessionLocale`.

## 3. Locale builder

- [x] 3.1 In `src/utils/date-utils.ts`, add a function that checks the session `dates` data. It returns usable names only if every array has the expected length (12 / 7 / 2 / 2).
- [x] 3.2 Add a function that builds a `date-fns` `Locale` from the base locale and the session data. Implement `localize.month`, `localize.day`, `localize.era` and `localize.dayPeriod` with the width/context mapping in design D2. Set `options.weekStartsOn` and `options.firstWeekContainsDate` (D3). Keep `match` from the base locale.
- [x] 3.3 Change `setupLocales` to: find the base locale (current lookup, else `enUS`), build the session locale when the data is usable, register it under the full `languageTag`, and return that tag. Otherwise, register the base locale under the full tag (fallback, D5).
- [x] 3.4 Confirm `src/helpers/useSetup.ts` passes the returned tag to the picker's `locale` prop unchanged.

## 4. Unit tests

- [x] 4.1 Session data present, language with no exact `date-fns` locale (`ar-IQ`): the registered locale formats April as the session's month name, not the `ar` name.
- [x] 4.2 Formatting context (`MMMM`) and standalone context (`LLLL`) return the values from design D2's table.
- [x] 4.3 Weekday names, eras and AM/PM come from the session data.
- [x] 4.4 `dates` missing: the base locale is registered, and the calendar shows the base names.
- [x] 4.5 `dates` with a wrong-length array: same fallback as 4.4.
- [x] 4.6 The locale is registered under the full language tag (`ar-IQ`), and the setup returns that tag. Covered through the rendered widget: the picker shows session names only if it receives the registered key (4.1).
- [x] 4.7 Drive the assertions through the rendered `DatePicker` (RTL), where practical, rather than through the builder's internals.

## 5. E2E

- [x] 5.1 In the test project, add a language whose session month names differ from `date-fns` (for example `ar-IQ`). Add a page, or a way to switch to that language, with a Data Grid date filter. Done with mxcli: `ar_IQ` is enabled in the test project. The spec opens a browser context with locale `ar-IQ`, so the anonymous session uses Arabic and no extra page is needed.
- [x] 5.2 Add a spec in `e2e/` that reads `mx.session.getConfig().locale.dates` in the page, opens the calendar, and compares the month dropdown options and the weekday header with the session names.
- [x] 5.3 In the same spec, assert that the expected session month names differ from the `date-fns` `ar` names, so the test cannot pass on a build that ignores the session.
- [x] 5.4 Follow `docs/requirements/e2e-test-guidelines.md`.

## 6. Release notes

- [x] 6.1 Add a CHANGELOG entry under Unreleased: "We fixed an issue where the calendar showed month and weekday names that were different from the rest of the app, for example in Arabic."
- [x] 6.2 Run lint and unit tests in the package.

## 7. Fixes from test

- [x] 7.1 Weekday header: take `short` and `narrow` day names from the base locale (design D7). Unit test: the header shows the base short names, and the columns' accessible names stay the session's full names.
- [x] 7.2 Typed month names: add `match.month` and `match.day` built from the session names, longest name first, falling back to the base `match` (design D8). Unit tests: editing the day of a displayed `d MMMM yyyy` value, a two-word month name, the longest of two names that share a start, and a `date-fns` name the input never shows.
- [x] 7.3 Update the e2e spec: the header shows the `date-fns` short names, and the accessible column names are the session's full names.
- [x] 7.4 Record the mixed-language screen-reader day label as out of scope (proposal, design Risks).
