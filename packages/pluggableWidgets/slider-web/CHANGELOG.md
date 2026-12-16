# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- We fixed an issue where screen readers did not announce the validation message when the slider handle was focused.

## [3.0.4] - 2026-07-17

### Fixed

- We fixed an issue where the widget was not loading in the Dojo client due to a broken JavaScript bundle.

## [3.0.3] - 2026-06-15

### Fixed

- We fixed mark labels and tooltip values not respecting the decimal places and locale settings configured on the value attribute. Numbers now display with the correct decimal separator, digit grouping, and number of decimal places.

## [3.0.2] - 2026-02-19

### Fixed

- We fixed an accessibility issues with slider handle not linked to the label. Fix contributed by @DiljohnSingh.

## [3.0.1] - 2026-02-10

### Added

- We added a license file and a readme documenting all open source dependencies used in this package.

## [3.0.0] - 2026-01-06

### Changed

- We increase the rc-slider library version dependencies to support react 19.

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

## [2.1.0] - 2023-06-06

### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

## [2.0.1] - 2022-05-04

### Fixed

- We fixed an issue with slider being rendered collapsed when "Show label" was set to "Yes" (Ticket #145543)

### Changed

- We changed widget properties order to align UX between Studio and Studio Pro

## [2.0.0] - 2021-12-23

### Changed

- Converted into a pluggable widget.
