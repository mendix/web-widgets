# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The drop-down sort now requires Mendix 11.18 or newer.

- We moved the texts of the drop-down sort to system texts. You translate and change them once for the whole app in the system texts editor, and you can override them for a single drop-down sort. When you update the widget in Studio Pro 11.18 or newer, the values you set for the moved text properties stay as overrides on each drop-down sort. The value of "Empty option caption" stays as the caption of the empty option only. It is no longer the placeholder, so set the new "Placeholder" system text if you want one.

- The texts have English and Dutch defaults. If your app uses another language, such as German, translate them in App Explorer > System texts.

### Changed

- The "Empty option caption", "Sort order button caption" and "Input caption" properties are now system texts. The empty option in the list keeps "Select an attribute" by default.

- The placeholder of the input is now its own system text, "Placeholder", which is empty by default. Before, the "Empty option caption" was also shown as the placeholder, so if you used it for that, set the "Placeholder" text too.

- The drop-down sort now has accessible names by default: "Sort by" for the input and "Sort order" for the sort order button.

## [3.11.12] - 2026-12-16

### Fixed

- We fixed an issue where the list of sort attributes was narrower than the input in Chrome 159 and later.

## [3.11.4] - 2026-08-24

### Fixed

- We fixed React console warnings from uncontrolled input elements.

## [3.4.0] - 2025-10-01

### Fixed

- We fixed an issue with Gallery widget causing errors when Mendix app is being used in an iframe.

- We fixed an issue with Dropdown sort widget not showing attribute captions correctly.

## [1.2.2] - 2025-03-31

### Fixed

- We removed read only style being applied incorrectly.

## [1.2.1] - 2024-09-23

### Changed

- Widget maintenance.

## [1.2.0] - 2024-09-13

### Changed

- Reworked and improved integration with gallery.

## [1.1.2] - 2023-10-13

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [1.1.1] - 2023-05-26

### Changed

- We updated the light and dark icons and tiles for the widget.

- We changed colors in the structure mode preview for dark and light modes.

## [1.1.0] - 2021-12-23

### Added

- We added dark mode to Structure mode preview.

- We added dark icons for Tile and List view.

## [1.0.0] - 2021-09-28

### Added

- We added the capability to sort Gallery widget.
