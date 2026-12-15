# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The skip link now requires Mendix 11.18 or newer.

- We moved the link text of the skip link to system texts, so you can translate it. You translate and change it once for the whole app in the system texts editor, and you can override it for a single skip link. When you update the widget, Studio Pro drops the value you set for the "Link text" property, so set it again as a system text or an override.

### Added

- Created skiplink widget.
