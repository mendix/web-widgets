# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The barcode generator now requires Mendix 11.18 or newer.

- We moved the "Empty message", "Button text" and "Button aria-label" texts of the barcode generator to system texts. You translate and change them once for the whole app in the system texts editor, and you can override them for a single barcode generator. When you update the widget in Studio Pro 11.18 or newer, the values you set for these properties stay as overrides on each barcode generator.

### Changed

- The messages shown when a barcode or Data Matrix can't be generated are now system texts, so you can translate them. Before, they were always in English.

## [1.1.1] - 2026-12-07

### Security

- Updated dompurify library to version 3.5.1 to incorporate latest security fixes.

## [1.1.0] - 2026-10-26

### Added

- Added Data Matrix and GS1 Data Matrix generation support, including square and rectangular symbol shapes.

### Security

- Updated dompurify library to version 3.4.17 to incorporate latest security fixes.

## [1.0.0] - 2026-04-17

### Added

- Initial release of QR Code Generator widget

- Generate QR codes from string input

- Configurable QR code properties

- Download functionality for barcodes

- Comprehensive configuration and styling settings for various barcode types
