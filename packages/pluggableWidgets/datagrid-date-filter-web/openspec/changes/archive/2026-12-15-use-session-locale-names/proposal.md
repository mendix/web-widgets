## Why

The Date Filter calendar shows month and weekday names from a built-in `date-fns` locale, picked by the session language tag. The rest of the Mendix app shows names from the session locale that the runtime sends. When the two disagree, the grid filter and the form date pickers show different names for the same month.

Reported case (WC-3515, support ticket 283732, Studio Pro 10.24.15): with an Arabic language such as `ar-IQ`, `date-fns` has no matching locale and the widget falls back to `ar`. The filter shows أبريل (Abrīl) for April. The form date pickers show نيسان (Nīsān), the name in the session locale. A language tag with no `date-fns` match at all makes the calendar show English names.

## What Changes

- Build the calendar locale from the session locale's `dates` data: month names, weekday names, eras, and AM/PM labels. Take the first day of the week and the first-week rule from the session too.
- Use the closest built-in `date-fns` locale only as the base for the parts the session does not provide. This includes the short weekday names in the calendar header: the session has no names that short, and its short names do not fit the header cells.
- Parse typed month and weekday names with the session names, so a value the input displays can be typed back.
- Register the built locale under the full language tag (for example `ar-IQ`), not the bare language (`ar`).
- If the session locale has no usable `dates` data, keep today's behaviour: built-in locale by language tag.
- Add an e2e test that opens the calendar in a non-English language and compares its month and weekday names with `mx.session.getConfig().locale.dates`, read live. This test fails when the internal session shape changes.
- Add a CHANGELOG entry: the calendar now shows the same month and weekday names as the rest of the app.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `date-picker-integration`: the "Session locale and date format configure the calendar" requirement changes. The calendar's names come from the session locale, not from a built-in `date-fns` locale.

## Out of scope

- **Translated day labels for screen readers.** The day label (`Choose …`) uses the base locale's long date pattern and ordinals. For a language with no `date-fns` locale, such as Swahili, the base is English, so the label mixes the session names with an English pattern. Before this change it was all English. Not fixed here.
- **Date Time Picker widget.** `date-time-picker-web` has an identical `setupLocales` and the same bug. It gets its own ticket.
- **Forcing Latin month names.** The customer asked to show Latin month names in every language. The platform has no setting for this. It is a separate feature request.
- **Buddhist calendar year offset.** The client handles it outside the locale object. Not part of this change.

## Impact

**Widget source (`datagrid-date-filter-web`)**

- `src/utils/date-utils.ts`: `setupLocales` builds and registers the session-derived locale. `getLocale`'s fallback stays.
- `typings/global.d.ts`: `MXSessionLocale` gains optional `minimalDaysInFirstWeek` and `dates`. They are optional because older runtimes may not send them.
- `src/helpers/useSetup.ts`: passes the full language tag as the picker `locale`.
- Unit tests for the locale builder and the fallback.

**E2E**

- A test project page with a non-English language (an Arabic variant with no `date-fns` match, for example `ar-IQ`).
- A new spec in `e2e/` that compares the calendar's names with the live session data.

**Dependencies**

- None added. The locale is built without importing `date-fns` internal (`_lib`) helpers.

**Compatibility**

- The widget's minimum is Mendix 9.17. It has not been checked which runtime versions send every `dates` field. The fallback covers runtimes that do not.

**Release**

- CHANGELOG entry under Unreleased. The widget ships inside the `data-widgets` module, which needs its own changelog entry at release time.
