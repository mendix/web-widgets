# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The number filter now requires Mendix 11.18 or newer.

- We moved the texts of the number filter to system texts. You translate and change them once for the whole app in the system texts editor, and you can override them for a single number filter. When you update the widget in Studio Pro 11.18 or newer, the values you set for the moved text properties stay as overrides on each number filter. Studio Pro still drops the value you set for "Placeholder", so set it again as a system text or an override.

- The German default of the "Input caption" ("Suche") is no longer included, because system texts ship English and Dutch defaults only. In apps that use German, translate the number filter texts in App Explorer > System texts.

### Changed

- The "Placeholder", "Comparison button caption" and "Input caption" properties are now system texts. The filter type menu has the accessible name "Select filter type" by default, the input keeps "Search", and the placeholder stays empty by default.

- The filter types in the comparison menu ("Greater than", "Equal", "Empty" and the other options) now use system texts, so you can translate them. Before, they were always in English.

## [3.10.0] - 2026-05-06

### Fixed

- We fixed an issue with filter selector dropdown not choosing the best placement on small viewports.

- We fixed an issue where selecting Empty or Not empty could cause keyboard focus to jump away from the filter controls.

## [3.9.0] - 2026-03-23

### Fixed

- We fixed an issue where widgets with the Saved attribute configured would crash in some cases.

## [3.8.1] - 2026-02-19

### Changed

- We improved the filter selector dropdown behavior so it now automatically selects the best placement based on the available space.

## [3.6.0] - 2025-10-01

### Changed

- Internal improvements.

## [3.4.0] - 2025-09-12

### Changed

- Internal improvements.

## [3.2.0] - 2025-08-18

### Changed

- Internal improvements.

## [2.9.3] - 2025-05-26

### Fixed

- We fixed an issue with filter popup positioning.

## [2.9.2] - 2025-05-19

### Fixed

- We fixed an issue with number filter not working in some locales

## [2.9.1] - 2025-03-20

### Fixed

- We fixed an issue where non-adjustable default filters were overridden by personalization settings.

## [2.8.4] - 2024-11-13

### Changed

- We improved type mismatch filter error message.

### Fixed

- We fixed an issue where onChange wouldn't triggered on empty or not empty filter.

### Breaking changes

- We improved accessibility for the filter type select button - the select menu shows on enter, space, and arrow keys.

### Added

- We improved screen reader integration.

## [2.8.3] - 2024-10-31

### Fixed

- We fixed an issue with grid wide filters not resetting.

## [2.8.2] - 2024-10-14

### Fixed

- We fixed an issue where filters wouldn't reset.

## [2.8.1] - 2024-09-23

### Changed

- Widget maintenance.

## [2.8.0] - 2024-09-20

### Breaking changes

- We removed "Group key" property.

## [2.7.0] - 2024-09-13

### Changed

- Improved integration with parent widgets.

### Added

- Group key -- a new setting to associate the filter with the group (see "Filter groups" in docs for more information).

## [2.6.1] - 2024-08-15

### Fixed

- We fixed an issue with the filter unexpectedly focusing when combined with conditional visibility.

## [2.6.0] - 2024-06-19

### Added

- A new hook that subscribes the widget to `Set_Filter` action.

### Changed

- We update event listener for `Reset_Filter` to allow reset to default value.

## [2.5.1] - 2024-04-30

### Fixed

- We resolved an issue where the default value was not working in certain cases.

## [2.5.0] - 2024-03-27

### Added

- A new hook that subscribes the widget to external events.

## [2.4.3] - 2023-10-13

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [2.4.2] - 2023-06-21

### Fixed

- We fixed issue with initial filter condition.

## [2.4.1] - 2023-05-26

### Changed

- We updated the light and dark icons and tiles for the widget.

- We changed colors in the structure mode preview for dark and light modes.

## [2.4.0] - 2023-05-01

### Fixed

- We fixed an issue with widget rendering and performance.

### Breaking changes

- We introduce a breaking change that affects how widget is reacting on default value changes. Starting with this version, widget use the default value attribute only as an initial value, and any further changes to the default value attribute will be ignored.

## [2.3.1] - 2022-08-11

### Fixed

- We fixed an issue with sync of widget defaultValue property and current filter value (#151789)

## [2.3.0] - 2022-05-11

### Added

- We added the options to filter for empty and non-empty values.

## [2.2.0] - 2021-12-23

### Added

- We added dark mode to Structure mode preview.

- We added dark icons for Tile and List view.

## [2.0.2] - 2021-10-13

### Added

- We added the possibility to store the filter value in an attribute and trigger an onChange event on every filter change.

- We added a "Enable advanced options" toggle for Studio users.

## [2.0.1] - 2021-10-07

### Fixed

- We fixed an issue where widgets get duplicate identifiers assigned under certain circumstances which causes inconsistencies in accessibility.

## [2.0.0] - 2021-09-28

### Added

- We added the possibility to reuse the filter with Gallery.

- We added a toolbox category and toolbox tile image for Studio & Studio Pro.

### Changed

- We renamed the widget to Number filter.
