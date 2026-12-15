# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The color picker now requires Mendix 11.18 or newer.

- We moved the "Invalid format message" of the color picker to system texts. You translate and change it once for the whole app in the system texts editor, and you can override it for a single color picker. In the message, use `{1}` instead of `:colors:` to show the sample format. When you update the widget, Studio Pro drops the value you set for the "Invalid format message" property, so set it again as a system text or an override.

## [2.1.8] - 2026-07-17

### Fixed

- We fixed an issue where the widget was not loading in the Dojo client due to a broken JavaScript bundle.

## [2.1.7] - 2026-06-19

### Fixed

- We fixed an issue where the color picker would enter a stuck drag mode when placed inside a popup page, causing the color to keep changing on mouse move without holding the mouse button.

## [2.1.6] - 2026-05-07

### Fixed

- We fixed an issue with On change action not triggering in some cases.

## [2.1.5] - 2026-03-06

### Fixed

- We fixed an issue where the widget would still change values in the previous Data View context after a context switch in the "listen to widget" setup.

## [2.1.4] - 2026-02-09

### Added

- We added a license file and a readme documenting all open source dependencies used in this package.

## [2.1.3] - 2025-03-21

### Fixed

- We fixed an issue with Color Picker not working in React client.

## [2.1.2] - 2024-08-28

### Changed

- Changed action required to false to avoid unnecessary warnings in the Studio Pro.

## [2.1.1] - 2023-09-27

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [2.1.0] - 2023-06-05

### Changed

- We updated the light and dark icons and tiles for the widget.

## [2.0.1] - 2022-02-25

### Changed

- We reorganized widget configuration structure

## [2.0.0] - 2022-02-10

### Changed

- Converted into a pluggable widget.
