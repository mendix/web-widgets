# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The gallery now requires Mendix 11.18 or newer.

- We moved the texts of the gallery to system texts. You translate and change them once for the whole app in the system texts editor, and you can override them for a single gallery. When you update the widget, Studio Pro drops the values you set for the moved text properties, so set them again as system texts or overrides.

### Changed

- The aria labels in the "Texts" tab ("Filter section", "Empty message" and "Content description") are now system texts. You translate and change them once for the whole app in the system texts editor, and you can still override them for a single gallery.

- The selection count texts ("Item count singular" and "Item count plural"), the "Clear selection" label and the "Load more" caption are now system texts. In the selection count texts, use `{1}` instead of `%d` to show the number of selected items.

- The filter section, the empty message and the list of items now have the accessible names "Filters", "No items" and "Gallery" by default.

- The paging buttons and the paging status now use system texts, so you can translate them. Before, they were always in English.

### Fixed

- We fixed an issue where the "Filter section" aria label was not applied to the filter section.

## [3.11.9] - 2026-11-04

### Fixed

- We fixed an issue where the "Refresh time (in seconds)" property had no effect and the gallery did not reload its data periodically.

## [3.11.8] - 2026-10-22

### Fixed

- We fixed an issue where clicking a label inside the item content, such as the label of a checkbox, triggered the double click action with a single click.

## [3.11.7] - 2026-10-02

### Fixed

- We fixed an issue where SPACE and ENTER keyboard events were blocked in interactive elements (inputs, textareas, buttons) nested within gallery items. These keys now work normally in nested inputs while still triggering gallery item selection when pressed on the item itself.

## [3.11.5] - 2026-09-10

### Changed

- The pagination alignment design property now offers Left, Center and Right, and is applied above and below the gallery. Aligning the pagination moves the selection count or the load more button aside so both stay visible on the same row.

### Fixed

- We fixed the pagination alignment design property, which had no effect on the position of the pagination controls.

- We fixed an issue where custom pagination widgets always rendered below the gallery, ignoring the "Position of pagination" setting. Selecting "Above grid" now renders them above the gallery, and the page editor shows them in the same place as the running app. With "Both" selected, custom pagination widgets render once, below the gallery.

## [3.11.4] - 2026-08-24

### Fixed

- We fixed an issue where the Gallery widget could crash with an "invalid attribute id" error when a stored sort order referenced an attribute that was no longer available. The widget now falls back to the default sort order instead.

- We fixed an issue in Studio Pro design mode where widgets placed inside a gallery item could not be selected or hovered. Double-clicking them opened the properties of the surrounding container instead.

## [3.11.3] - 2026-07-27

### Fixed

- We fixed an issue where "Reset All Filters" and "Clear Selection" JavaScript actions did not work with the Gallery widget. Event listeners were not registered despite the required infrastructure being in place.

## [3.11.0] - 2026-05-27

### Added

- We added a "Custom item key" property in the Advanced section to provide stable item identifiers when using view entities, preventing scroll position loss during data refresh.

## [3.9.0] - 2026-03-23

### Fixed

- We fixed the pagination properties `Page attribute`, `Page size attribute`, and `Total count` not being shown in Studio Pro for Virtual Scrolling and Load More pagination modes.

### Changed

- We changed the structure of the gallery settings to align them with the data grid.

### Added

- We added the `Loaded rows` attribute to reflect the number of rows currently loaded. Available for Virtual Scrolling and Load More pagination modes.

- We added new attributes and a drop zone for custom pagination.

- We added support for the auto-select feature in multi-selection and single-selection mode.

## [3.8.0] - 2026-01-16

### Fixed

- We fixed an issue where the footer would take up unnecessary spacing when no content was rendered inside.

- We fixed an issue where the row count wasn't displayed when "Virtual scroll" is on.

### Added

- We added missing dutch translations for Gallery.

- We added a refresh interval property, to allow defining an interval (in seconds) for refreshing the content in Gallery

## [3.7.0] - 2025-11-11

### Added

- We added configurable selection count visibility and clear selection button label template for improved row selection management.

- We introduced a new caption setting for the clear selection button.

### Fixed

- We fixed an issue where setting the gallery gap to 0 caused an offset, which made the bottom border of items to dissapear.

## [3.6.1] - 2025-10-14

### Fixed

- We fixed issue with checkbox state. Now state is in sync with selection.

## [3.6.0] - 2025-10-01

### Fixed

- We fixed an issue with Gallery widget causing errors when Mendix app is being used in an iframe.

## [3.4.0] - 2025-09-12

### Fixed

- We fixed an issue where the column count was not reflected properly in the preview mode.

### Added

- Added a 'horizontal divider' option to Borders design property for Gallery list items, allowing improved visual separation and customization.

## [3.3.0] - 2025-08-28

### Added

- We implemented a new property to show a refresh indicator. With the refresh indicator, any datasource change shows a progress bar on top of Gallery.

## [3.2.0] - 2025-08-18

### Changed

- We removed all metadata stored in xpath to improve integration with other services.

## [3.1.0] - 2025-07-24

### Added

- Similar to Data Grid 2, Gallery now can store filters and sort configurations in an attribute or browser. These new settings can be found in the "Personalization" tab.

### Fixed

- We fixed an issue where the default sort order was not being applied.

## [3.0.1] - 2025-07-01

### Fixed

- We fixed an issue where gallery widget wasn't following screen breakpoints defined in custom-variables file.

## [1.14.1] - 2025-05-26

### Added

- We added an option to specify item descriptions in the gallery widget, improving accessibility for screen reader users.

## [1.13.0] - 2024-11-13

### Fixed

- Fixed issue with xpath when widget has many filters.

## [1.12.2] - 2024-10-31

### Fixed

- We resolved an issue where the gallery filter was not being applied at first.

- We fixed an issue with grid wide filters not resetting.

## [1.12.0] - 2024-09-23

### Changed

- Widget maintenance.

## [1.11.0] - 2024-09-20

### Breaking changes

- We removed "Filter groups" properties.

## [1.10.0] - 2024-09-13

### Changed

- Major filter improvement.

### Fixed

- Personalization sync and other minor fixes.

### Added

- The “Filter groups” is a new way of configuring header filters of the widget. This way of configuring filters has three main advantages over previous “Grid wide filtering”: 1. More than 4 filters are allowed in the header at the same time. 2. No restriction on filter type. The header can have one, two or more filters of the same data type. 3. Dropdown filters can use associations.

## [1.9.2] - 2024-08-20

### Fixed

- We fixed an issue where the style property was not applied.

## [1.9.1] - 2024-06-26

### Fixed

- We fixed an issue where cursor couldn't be moved inside text input fields with arrow keys.

## [1.9.0] - 2024-06-19

### Fixed

- We fixed an issue with Gallery widget where content may break out of grid boundaries. Thanks to Ronnie van Doorn for the suggestion.

### Changed

- We update event listener for `Reset_All_Filters` to allow reset to default value.

## [1.8.0] - 2024-04-30

### Changed

- We have changed the value displayed in the pagination on design mode. Now the value displayed is the page size.

### Added

- A new property that allows to change the behavior of the item selection.

- A new property that allows to configure the trigger event for the "on click" action.

## [1.7.0] - 2024-04-09

### Added

- Limited the number of items rendered on design mode to 3.

## [1.6.0] - 2024-03-27

### Added

- A new hook that subscribes the widget to external events.

## [1.5.0] - 2024-03-06

### Added

- We added a new feature to Gallery: Now it is possible to navigate on gallery items using keyboard.

- We added a new feature to Gallery: You can use the keyboard to select multiple items inside the gallery, just as simple as shift + arrow keys. You can also unselect an item with shift+space.

## [1.4.1] - 2023-11-28

### Fixed

- We fixed an issue with Gallery widget where infinite scroll was not creating scroll, blocking the user from scrolling and fetching more items.

- We fixed an editor preview issue with drag-and-drop as well as changed dropzone text to be appropriate.

## [1.4.0] - 2023-10-31

### Changed

- To better align with WAI ARIA web standards, in this release we change how items are selected using the keyboard (when selection is enabled): now to select or deselect items, the user should use the "shift+space" keyboard shortcut.

### Added

- This version introduces support for the "Select all" keyboard shortcut ("cmd+a" or "ctrl+a") that has effect when selection is enabled for the widget.

- A new feature: range selection. Starting from this version users may select a "range" of items by clicking on an item while pressing the shift key ("shift+click").

### Breaking changes

- To provide a better user experience and improve accessibility support, we introduced some minor changes to widget HTML and CSS. The most notable change is a new div element that will wrap each item if you enable the "On click" event in widget settings.

## [1.3.5] - 2023-10-13

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [1.3.4] - 2023-08-10

### Fixed

- We improved accessibility of the Gallery widget.

## [1.3.3] - 2023-07-13

### Fixed

- We fixed an issue with Gallery widget unnecessary requesting total count of items in virtual scrolling mode.

## [1.3.2] - 2023-05-26

### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

- We changed colors in the structure mode preview for dark and light modes.

### Fixed

- We fix virtual scrolling issue

## [1.3.1] - 2023-05-02

### Changed

- Minor changes in the internal structure of the widget.

## [1.3.0] - 2023-03-29

### Added

- With the new "Selection" property, it is now possible to make items in the gallery selectable. Additionally, it is possible to configure an "On selection change" action that runs when the selection changes.

## [1.2.0] - 2022-06-13

### Fixed

- We removed "widget-gallery-filter" element from DOM if no filters has been provided.

## [1.1.0] - 2021-12-23

### Added

- We added dark mode to Structure mode preview.

- We added dark icons for Tile and List view.

## [1.0.3] - 2021-11-16

### Fixed

- We fixed an issue causing a content inside rows to be re-rendered while using filtering.

## [1.0.2] - 2021-10-13

### Changed

- We made the "Enable advanced options" available only for Studio users, keeping all the advanced features available by default in Studio Pro.

## [1.0.1] - 2021-10-07

### Changed

- We added a check to prevent actions to be triggered while being executed

## [1.0.0] - 2021-09-28

### Added

- Added multiple filtering options

- Added responsiveness for Desktop, Tablet and Phones

- Added possibility to reuse filters from Data Grid.
