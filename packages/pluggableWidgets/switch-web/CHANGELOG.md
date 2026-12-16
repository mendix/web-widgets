# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- The validation message now has the same style as the validation messages of other input widgets.

### Fixed

- We fixed an issue where screen readers did not announce the validation message when the switch was focused.

## [4.3.0] - 2025-10-17

### Fixed

- Improved accessibility and input handling. Clicking the label now toggles the switch.

## [4.2.2] - 2024-08-28

### Changed

- Changed action required to false to avoid unnecessary warnings in the Studio Pro.

## [4.2.1] - 2023-09-27

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [4.2.0] - 2023-06-06

### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

## [4.1.0] - 2021-12-23

### Added

- We added dark mode to Structure mode preview.

- We added dark icons for Tile and List view.

## [4.0.0] - 2021-09-28

### Added

- We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [3.0.0] - 2021-04-23

### Added

- Add `Brand Secondary` `Style` design-property option.

- Add `aria-readonly` for improved accessibility.

### Changed

- Use `div` instead of `small` for improved semantics.

- Convert `Style` and `Device style` properties to design-properties.

- Label property converted to system property and moved to common tab.

- Editability property converted to system property and moved to common tab.

### Removed

- Removed `input` element.

- Removed `info` and `inverse` `Style` property options.

- Removed label width property.

## Older releases

See [marketplace](https://marketplace.mendix.com/link/component/50324) for previous releases.
