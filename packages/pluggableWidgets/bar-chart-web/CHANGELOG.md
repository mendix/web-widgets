# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [7.0.1] - 2026-12-03

### Fixed

- We fixed an issue where an aggregation function did not combine the bars of the same category.

## [7.0.0] - 2026-11-23

### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

## [6.4.0] - 2026-10-28

### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

## [6.2.1] - 2025-07-15

### Changed

- We updated shared charts dependency.

## [6.2.0] - 2025-06-03

### Fixed

- We fixed an issue with aggregate being removed on plotly 3.0

## [6.0.0] - 2025-02-28

### Changed

- We updated plotly.js library to version 3.0.

## [5.1.0] - 2024-10-28

### Changed

- We changed bundling to make plotly scannable by package scanners.

## [5.0.1] - 2024-10-15

### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

## [3.1.3] - 2023-11-21

### Fixed

- We fixed an issue where it was not possible to select entity attributes in the "bar color" expression editor. In versions of the widget before 4.0, after configuring the data source, entity attributes were available in the "bar color" expression editor. With this fix, entity attributes are accessible in the expression editor again for "bar color" setting.

## [3.1.2] - 2023-09-27

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [3.1.0] - 2023-06-06

### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.
