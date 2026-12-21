# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The calendar now requires Mendix 11.18 or newer.

### Changed

- The toolbar captions ("Today", "Day", "Week", "Month", "Agenda", "Year" and "Custom" for the work week), the agenda texts ("All Day", "Date", "Time", "Event" and "There are no events in this range."), the "+N more" link, the "Untitled Event" title and the screen reader labels of the days in the year view are now system texts, so you can translate them. Before, they were always in English. You translate and change them once for the whole app in the system texts editor, and you can override them for a single calendar. Captions and texts you set on custom toolbar items still win.

### Fixed

- Screen readers now announce the previous and next buttons in the toolbar as "Previous" and "Next". Before, these buttons had no name. The names are system texts, so you can translate them. If you set a button tooltip on a previous or next item of a custom toolbar, screen readers announce the tooltip instead.
- Screen readers now read the date of a day in the year view in the date format of the user's language, for example "21 dec 2026" in Dutch. Before, the date was always in the English order ("dec 21, 2026"). English dates don't change.

## [2.6.1] - 2026-10-08

### Changed

- We replaced the glyphicons in the toolbar previous and next buttons with Atlas icons.

## [2.6.0] - 2026-08-24

### Added

- We added a Year view, showing all 12 months at a glance with event indicators. You can choose which view opens when a day is clicked (Day, Week, Work week, Month, or Agenda).

### Breaking changes

- The new year view addition will be part of the standard view. This will be directly visible if you are currently using standard view mode in calendar.

## [2.5.0] - 2026-07-28

### Added

- We added a `showMultiDayTimes` property to control whether start/end times are displayed for multi-day events in the calendar.

### Fixed

- We fixed an issue in Custom view where the "Header day format" was only applied to the toolbar title and not to the day, week, and month column headers.

## [2.4.0] - 2026-03-20

### Fixed

- Improved handling of the start date attribute to ensure correct calendar initialization.

## [2.3.0] - 2026-02-17

### Added

- We added support for configuring calendar time grid density via timeslots and step properties to control the widget’s required space.

### Fixed

- We fixed an issue where the “On view range changed” event nanoflow did not trigger when switching from Day/Week to Month view, causing Month view to only load events from the last week instead of the full month range.

## [2.2.0] - 2025-11-11

### Added

- You can now customize which controls appear in the calendar’s top bar and how they are arranged, with optional captions, tooltips, and a link-style appearance.

- The calendar title can be formatted consistently across views, including custom work week.

- Time formatting is applied consistently to the time gutter and to event/agenda time ranges, with robust fallbacks for invalid patterns.

### Changed

- When the event time range is disabled, events no longer display start/end time text.

### Fixed

- Fixed localization to properly display date/time formatting, weekday names, and month names based on the Mendix application's configured language.

- Fixed custom format patterns not being applied when user-defined formats were provided for toolbar items.

- Fixed "Format string contains an unescaped latin alphabet character" error when custom format fields were left empty.

- Fixed abbreviated month names (MMM format) and short weekday names reverting to English when custom formats were used.

- Fixed error when selecting a default view that was not enabled in the toolbar items configuration.

- Fixed title expression not rendering the correct value.

### Breaking changes

- Custom view buttons and their captions are now set inside the Custom top bar views configuration.

## [2.0.0] - 2025-08-12

### Breaking changes

- Initial version of Calendar pluggable widget.

- Upgrading from any v1.x to v2.0.0 preview requires re-configuring the widget in Studio Pro. The property panel has been reorganised (e.g. View settings, Custom work-week options) and missing/renamed properties will be reset to their defaults. After installing v2.0.0 open each Calendar instance, review the settings and re-select the desired values.
