# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The option selector now requires Mendix 11.18 or newer.

- We moved the "No option text" of the option selector to system texts. You translate and change it once for the whole app in the system texts editor, and you can override it for a single option selector. When you update the widget in Studio Pro 11.18 or newer, the value you set for the "No option text" property stays as an override on each option selector.

## [1.2.0] - 2026-09-18

### Changed

- We renamed this widget to Option Selector. It still provides the same checkbox and radio button controls, and existing pages using it keep working without changes.

## [1.1.2] - 2026-06-04

### Fixed

- We fixed an issue where checkboxes remained visible in read-only "Content only" mode. Now only selected items are displayed as text, consistent with radio button behavior.

## [1.1.1] - 2026-02-24

### Fixed

- Fixed an issue with Association selection happening when reference set contains objects not present in Selectable objects list.

- Fixed an issue with long labels not displaying correctly.

## [1.1.0] - 2025-10-18

### Added

- We added a missing validation alert.

- Added aria-label property

### Changed

- The Caption property now appears below Entity.

- Moved the Group name attribute to the General tab in the General property group.

## [1.0.0] - 2025-08-25

### Added

- Initial release of Checkbox Radio Selection widget
