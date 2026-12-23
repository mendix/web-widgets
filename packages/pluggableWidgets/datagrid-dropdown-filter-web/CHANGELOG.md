# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The drop-down filter now requires Mendix 11.18 or newer.

- We moved the texts of the drop-down filter to system texts. You translate and change them once for the whole app in the system texts editor, and you can override them for a single drop-down filter. When you update the widget in Studio Pro 11.18 or newer, the values you set for the moved text properties stay as overrides on each drop-down filter.

- The texts have English and Dutch defaults. If your app uses another language, such as German, translate them in App Explorer > System texts.

### Changed

- The labels of the clear button and the show options button, and the screen reader text for the selected values, now use system texts, so you can translate them. Before, they were always in English.

- The "1 item selected (but not applied)" text, which a searchable single-selection filter shows when its selected value isn't among the options, now uses a system text with the number of selected values as `{1}`, so you can translate it. Before, it was always in English.

- The list of options of the drop-down filter now has an accessible name: the "Input label" text, "filter" by default, the same as the input.

## [3.11.10] - 2026-11-17

### Fixed

- We fixed an issue where pages with many drop-down filters became slow to scroll.

- We fixed an issue where, with lazy loading turned off, the drop-down filter loaded only part of the options after the user returned to the page. Because of this, a selected option could lose its caption and the filter was no longer applied to the data grid.

## [3.11.3] - 2026-07-27

### Fixed

- We fixed an issue with option filtering not working correctly with IME input methods.

## [3.10.0] - 2026-05-06

### Fixed

- We fixed an issue with filter selector dropdown not choosing the best placement on small viewports.

## [3.9.0] - 2026-03-23

### Fixed

- We fixed an issue with Dropdown filter captions not updating properly when their template parameters change.

## [3.8.1] - 2026-02-19

### Changed

- We improved the dropdown and filter selector behavior so that it now automatically selects the best placement based on the available space.

### Fixed

- We fixed an issue where certain selecting conditions, like rapidly selecting/deselecting would cause the widget to crash.

## [3.6.0] - 2025-10-01

### Changed

- Internal improvements.

## [3.4.0] - 2025-09-12

### Fixed

- We fixed label issues reported by Axe a11y tool

## [3.3.0] - 2025-08-28

### Fixed

- We implemented ellipsis truncation to resolve option caption overflow issues.

- We fixed an issue where tooltips were not displayed correctly when hovering over options.

## [3.2.0] - 2025-08-18

### Changed

- Internal improvements.

## [3.0.4] - 2025-08-05

### Fixed

- We enhanced dropdown widget customization by separating texts for empty selection, empty option caption, and input placeholder. This change allows for more granular control over the widget's text configurations.

- We improved dropdown widget usability with enhanced keyboard navigation, visual feedback, and interaction behavior.

### Breaking changes

- Text configurations for empty option, empty selection, and input placeholder need to be reviewed and reconfigured.

## [3.0.3] - 2025-07-24

### Fixed

- We fixed an issue where the "Use Lazy Load" flag was not being read properly. This caused the widget to always load lazily in association mode.

## [3.0.2] - 2025-07-10

### Added

- We added back missing expression configuration for caption after the major upgrade.

## [2.10.1] - 2025-04-16

### Fixed

- We fixed inconsistent filter behavior with showing ellipsis in smaller width.

## [2.10.0] - 2025-02-20

### Added

- New set of settings allowing to make drop-down look and behave similar to combobox widget

### Changed

- HTML is changed to meet modern accessibility requirements

## [2.9.3] - 2024-11-13

### Fixed

- We fixed an issue where filters not able to set guid value for reference selector.

### Changed

- We improved type mismatch filter error message.

## [2.9.2] - 2024-10-31

### Fixed

- We fixed an issue where onChange events were not being triggered on dropdown filter.

- We fixed an issue with dropdown filters in some cases not setting or resetting.

## [2.9.1] - 2024-09-23

### Changed

- Widget maintenance.

## [2.9.0] - 2024-09-20

### Breaking changes

- We removed "Group key" property.

## [2.8.0] - 2024-09-13

### Changed

- Improved integration with parent widgets.

### Added

- Group key -- a new setting to associate the filter with the group (see "Filter groups" in docs for more information).

## [2.7.1] - 2024-07-10

### Fixed

- We fixed on change event not triggering for association filters.

## [2.7.0] - 2024-06-19

### Added

- A new hook that subscribes the widget to `Set_Filter` action.

### Changed

- We update event listener for `Reset_Filter` to allow reset to default value.

## [2.6.0] - 2024-03-27

### Added

- A new hook that subscribes the widget to external events.

## [2.5.2] - 2023-12-06

### Fixed

- We fixed lazy loading in dropdown filter not working issue (Ticket #200943).

## [2.5.1] - 2023-10-13

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [2.5.0] - 2023-08-10

### Changed

- We changed the DOM Structure for dropdown filter to appear inline with the container in order to make the component more accessible.

## [2.4.3] - 2023-06-21

### Fixed

- We fixed issue with initial filter condition.

## [2.4.2] - 2023-06-09

### Changed

- We fixed visilibity issue when dropdown filter is used with layers of modals/popups.

## [2.4.1] - 2023-05-26

### Changed

- We updated the light and dark icons and tiles for the widget.

- We changed colors in the structure mode preview for dark and light modes.

## [2.4.0] - 2023-05-01

### Fixed

- We fixed an issue with widget rendering and performance.

### Breaking changes

- We introduce a breaking change that affects how widget is reacting on default value changes. Starting with this version, widget use the default value attribute only as an initial value, and any further changes to the default value attribute will be ignored.

## [2.3.0] - 2023-02-17

### Changed

- We added support for association filtering.

## [2.2.3] - 2022-08-11

### Fixed

- We fixed an issue with sync of widget defaultValue property and current filter value (#151789)

## [2.2.2] - 2022-04-13

### Fixed

- We fixed this widget to be compatible with strict CSP mode.

## [2.2.1] - 2022-01-19

### Fixed

- We fixed an issue when selecting an invalid value for an attribute was cleaning the filter if used in Gallery or Data grid 2 header. Now it will match the correct attribute and apply the filter anyway (Ticket #138870).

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

## [1.3.1] - 2021-07-16

### Changed

- We fixed an issue in Drop-down filter where the default values were not working.

## [1.3.0] - 2021-07-07

### Added

- We added support for filtering Boolean attributes. Values can be: 'true' or 'false';
