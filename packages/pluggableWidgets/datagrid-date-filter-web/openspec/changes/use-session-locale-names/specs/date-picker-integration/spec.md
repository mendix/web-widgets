## MODIFIED Requirements

### Requirement: Session locale and date format configure the calendar

The widget SHALL derive the calendar's locale, first day of week, and accepted date formats from the active Mendix session locale. When the session locale provides date names, the calendar's month names, full weekday names, era names, and day-period labels SHALL come from the session locale, so that they match the rest of the app. The short weekday names in the calendar header SHALL come from the date library locale that best matches the language tag, because the session provides no names that fit the header cells. Typed month and weekday names SHALL be parsed with the session names, so that any value the input displays is accepted when typed. The widget SHALL register this locale under the session's full language tag. When the session locale does not provide usable date names, the widget SHALL fall back to the built-in date library locale that best matches the language tag for the names. The session locale's first day of week and first-week rule SHALL always override the date library locale's values, also in the fallback, because app developers configure them in Studio Pro. Short day and month tokens SHALL be widened so values with leading zeros parse, uppercase day-of-week tokens SHALL be lowercased to match the picker's format standard, and both the widened and original patterns SHALL be accepted when they differ. Date parsing SHALL be strict. The month and year selectors SHALL be rendered as dropdowns.

#### Scenario: Calendar names come from the session locale

- **WHEN** the session locale provides month and weekday names
- **AND** the user opens the calendar
- **THEN** the month dropdown options and the calendar header show the session locale's month names
- **AND** each weekday column's accessible name is the session locale's full weekday name

#### Scenario: Weekday header keeps short names

- **WHEN** the session locale provides weekday names
- **AND** the user opens the calendar
- **THEN** the weekday header shows the short weekday names of the date library locale that best matches the language tag

#### Scenario: Displayed value with month names can be typed back

- **WHEN** the session date pattern contains a month-name token (for example `d MMMM yyyy`)
- **AND** the session month names differ from the date library's names
- **AND** the user types a date with a session month name, or edits the day of the displayed value
- **THEN** the filter accepts the value

#### Scenario: Longest month name wins

- **WHEN** one session month name starts with another (for example `Jun` and `June`)
- **AND** the user types a date with the longer name
- **THEN** the filter parses the longer name's month

#### Scenario: Language without a matching date library locale

- **WHEN** the session language tag has no exact date library locale (for example `ar-IQ`)
- **AND** the session locale provides month and weekday names
- **THEN** the calendar shows the session locale's names, not the names of the language-only fallback locale (for example `ar`)

#### Scenario: Locale is registered under the full language tag

- **WHEN** the widget sets up the calendar locale
- **THEN** the locale is registered and passed to the picker under the session's full language tag

#### Scenario: Week settings come from the session locale

- **WHEN** the widget sets up the calendar locale
- **THEN** the calendar's first day of week comes from the session locale, not from the date library locale
- **AND** the first week of the year follows the session locale's minimal days in first week

#### Scenario: Session date names are missing or malformed

- **WHEN** the session locale has no date names, or a name list has an unexpected length
- **THEN** the calendar shows the names of the built-in date library locale that best matches the language tag
- **AND** the calendar's first day of week still comes from the session locale
- **AND** the calendar still opens and filters

#### Scenario: Short format tokens accept padded input

- **WHEN** the session date pattern uses single `d` or `M` tokens
- **THEN** the picker accepts both the widened pattern and the original session pattern

#### Scenario: Uppercase day-of-week token is normalized

- **WHEN** the session date pattern contains an uppercase `E`
- **THEN** the pattern passed to the picker uses a lowercase `e`

#### Scenario: Month and year are chosen from dropdowns

- **WHEN** the calendar is open
- **THEN** month and year are selectable via dropdown selects rather than scroll lists

## ADDED Requirements

### Requirement: Live check of the session locale shape

The widget's e2e suite SHALL include a test that runs the widget in a non-English language and compares the rendered calendar names with the session locale read from the running app. The test SHALL fail when the session locale no longer provides date names in the shape the widget reads.

#### Scenario: Rendered names match live session data

- **WHEN** the e2e test opens the calendar on a page whose language has session month names that differ from the date library's names
- **THEN** the month dropdown options equal the session locale's month names read from the running app
- **AND** the weekday columns' accessible names equal the session locale's full weekday names in the calendar's week order
- **AND** the weekday header shows the date library's short weekday names in the same order

#### Scenario: Session shape changes

- **WHEN** a runtime version renames, moves, or removes the session date names
- **THEN** the e2e test fails
