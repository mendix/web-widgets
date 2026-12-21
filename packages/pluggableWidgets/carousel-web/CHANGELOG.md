# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The carousel now requires Mendix 11.18 or newer.

### Changed

- The labels of the previous and next buttons and of the pagination bullets, and the messages announced on the first and last slide, are now system texts, so you can translate them. Before, they were always in English. You translate and change them once for the whole app in the system texts editor, and you can override them for a single carousel.

### Fixed

- The pagination bullets are now numbered from 1, so "Go to slide 2" goes to the second slide. Before, the numbering started at 0.

## [2.4.1] - 2026-12-03

### Fixed

- We fixed an issue where keyboard users could move focus into slides that are not shown, while screen readers skip them.

## [2.4.0] - 2026-10-02

### Changed

- We updated swiper library dependency to v14.2

### Added

- We added the option to configure number of slides per view (slides visible at the same time on slider's container) - contribution of @DiljohnSingh

- We added the option to configure the numbers of slides for group sliding. Useful to use with slidesPerView > 1 - contribution of @DiljohnSingh.

- When more than one slide is shown or grouped, slides now align to the start of the carousel and the fade animation is turned off, because it only supports one slide at a time.

### Fixed

- We fixed design preview not showing proper editable content height for widget dropzone area.

## [2.3.2] - 2026-04-13

### Changed

- We updated underlying dependencies to mitigate potential security vulnerabilities.

## [2.3.1] - 2026-02-12

### Fixed

- Added focus indicator and background to navigation buttons of carousel, removed autoplay by default

## [2.3.0] - 2025-08-19

### Changed

- We update swiper library dependency from v9 to v11.

## [2.2.1] - 2023-09-27

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [2.2.0] - 2023-06-29

### Changed

- We updated swiper package version to 9.4

- DOM changes from <div> wrapper to <ul> and <li>

### Fixed

- We fixed accessibility issue with carousel

## [2.1.0] - 2023-06-05

### Changed

- We updated the light and dark icons and tiles for the widget.

## [2.0.0] - 2022-03-07

### Added

- We added new properties such as _autoplay_, _animation_, _pagination_, _navigation_, _infinite loop_, _delay_.

### Changed

- We changed the widget to a pluggable widget.

- We changed the library for Carousel widget to use Swiper.

- We changed the data source selection, now you can put your preferred widget inside carousel content.
