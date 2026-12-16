# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- When both bounds have a validation message, the widget now shows them together in one validation message.

### Fixed

- We fixed an issue where screen readers did not announce the validation message when a slider handle was focused.

## [3.0.3] - 2026-07-17

### Fixed

- We fixed an issue where the widget was not loading in the Dojo client due to a broken JavaScript bundle.

## [3.0.2] - 2026-06-15

### Fixed

- Mark labels and numeric tooltips now respect the configured `decimalPlaces` and the user's session locale (decimal separator and thousands grouping). Previously, marks and tooltips rendered raw numbers via `.toString()`, ignoring locale and decimal precision settings.

## [3.0.1] - 2026-02-10

### Added

- We added a license file and a readme documenting all open source dependencies used in this package.

## [3.0.0] - 2026-01-07

### Breaking changes

- We updated rc-slider library to @rc-component/slider. This is a major version upgrade of rc-slider that might break current custom styling.

## [2.1.4] - 2024-08-28

### Changed

- Changed action required to false to avoid unnecessary warnings in the Studio Pro.

## [2.1.3] - 2024-07-15

### Fixed

- We fixed an issue with initial value being reset to default min value.

## [2.1.2] - 2024-06-25

### Fixed

- We fixed an issue where tooltip of the slider wouldn't position itself correctly when scrolling the page.

## [2.1.1] - 2023-09-27

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [2.1.0] - 2023-06-05

### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

## [2.0.0] - 2021-12-23

### Changed

- Converted into a pluggable widget.
