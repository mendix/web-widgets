# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Screen readers now announce the progress circle as a progress bar, with its current value, minimum and maximum. When a text or percentage label is shown, they read the label as the value, including a value above the maximum.
- We added the "Aria label" property to name the progress circle for screen readers. It defaults to "Progress".

## [3.4.0] - 2026-11-02

### Added

- We added the "Allow values above maximum" property. When enabled, a progress value higher than the maximum no longer shows an error: the circle stays full, the percentage label shows the actual value (for example 120%), and the widget gets the `widget-progress-circle-overflow` class so you can style it.

## [3.3.3] - 2026-02-10

### Added

- We added a license file and a readme documenting all open source dependencies used in this package.

## [3.3.2] - 2024-08-28

### Changed

- Changed action required to false to avoid unnecessary warnings in the Studio Pro.

## [3.3.1] - 2023-09-27

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [3.3.0] - 2023-08-02

### Fixed

- We fix security issues on 3rd party components.

## [3.2.0] - 2023-06-05

### Changed

- We updated page explorer's caption to display [type, current value].

- We updated the light and dark icons and tiles for the widget.

## [3.1.0] - 2021-12-23

### Added

- We added dark mode to Structure mode preview.

- We added dark icons for Tile and List view.

## [3.0.1] - 2021-12-03

### Fixed

- We fixed an issue that causes design properties and styles to not be applied to the widget in Design mode & Studio.

## [3.0.0] - 2021-09-28

### Added

- We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [2.1.0] - 2021-07-07

### Added

- Added structure preview.
