# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.1] - 2026-12-03

### Fixed

- We fixed an issue where PDF documents were not scaled to the width of the widget, and the Fit to width button did not fit the document to the widget's width, when the widget width is set in pixels or percentage.

## [1.3.0] - 2026-08-20

### Added

- We added in-document text search for PDF files, with match highlighting and previous/next navigation across pages.

### Changed

- We updated library dependencies version of document viewer.

## [1.2.2] - 2026-07-17

### Fixed

- We fixed an issue where the widget was not loading in the Dojo client due to a broken JavaScript bundle.

## [1.2.1] - 2026-06-19

### Changed

- We changed the internal structure of the widget

### Fixed

- We fixed an issue where checkmarks and other special characters in PDFs were not displayed correctly.

## [1.2.0] - 2025-10-29

### Added

- We added feature in document viewer to enter the pdf page number manually. Thank you @mx-kshitij for the pull request.

## [1.1.1] - 2025-09-26

### Changed

- We added advanced configuration to allow users to specify a self-hosted PDF.js worker file.

## [1.1.0] - 2025-09-11

### Changed

- We moved the bundle of pdfjs worker to local build instead of using CDN for better CSP compliance.

## [1.0.0] - 2025-05-05

### Added

- Initial widget implementation with DOCX,PDF,XLSX,TXT, and Image viewing capability.
