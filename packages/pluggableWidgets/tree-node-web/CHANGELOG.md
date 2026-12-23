# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The tree node now requires Mendix 11.18 or newer.

- We moved the "No data message" of the tree node to system texts. You translate and change it once for the whole app in the system texts editor, and you can override it for a single tree node. When you update the widget in Studio Pro 11.18 or newer, the value you set for the "No data message" property stays as an override on each tree node.

## [3.11.11] - 2026-12-07

### Fixed

- We fixed an issue where dropdowns, such as a combo box menu, inside a tree node could be hidden behind the content of the next tree node.

## [3.11.7] - 2026-10-02

### Fixed

- We fixed an issue where the tree did not reflect a new data source sort order (for example after changing a sequence attribute) until the page was reopened.

- We fixed an issue where all nodes collapsed when the data source refreshed. Expanded and collapsed nodes now keep their state, and the tree no longer clears while the data source is reloading.

- We fixed an issue where a node did not show that it has children after a child was added to it. Expanding a node now always pre-loads one level ahead, also for children that arrive after the expansion, which restores the missing expand icon on nodes deeper than two levels.

- We fixed an issue where a tree node's loading spinner would never disappear when using a microflow data source with "Start expanded" set to yes.

- We fixed an issue where expanding one node could permanently remove the expand icon from an unrelated, unexpanded node elsewhere in the tree when using a microflow data source.

- We fixed an issue where a node's expand icon for a deeper tier would not appear until that node was collapsed and expanded again.

- We fixed an issue where, with "Start expanded" set to yes, tree nodes deeper than the second level would not show an expand icon until a parent node was manually collapsed and expanded again.

- We fixed an issue where nodes shown after the data source was filtered elsewhere on the page (for example by a gallery or a list view acting as a filter) had no expand icon and could not be opened at all, even though they had children.

## [3.11.0] - 2026-05-27

### Added

- We added `Parent association` config to allow creating infinite level treenodes by using self reference association to itself. Fill this configuration with the association and Treenode will render as an infinite treenode.

## [3.8.0] - 2026-01-16

### Changed

- We changed `hasChildren` configuration from boolean to expression.

### Fixed

- We fixed an issue where Tree Nodes showing loading spinner when children can't be found while `hasChildren` property configured to `true`.

## [3.6.0] - 2025-10-01

### Changed

- Internal improvements.

## [3.4.0] - 2025-09-12

### Changed

- Internal improvements.

## [1.2.1] - 2024-11-13

### Fixed

- We fixed an issue where Tree Nodes resetting it's collapse state while reloading data.

## [1.2.0] - 2024-05-15

### Fixed

- We fixed an issue with nested Tree Nodes, where the nested empty Tree Node would break its parent behavior.

## [1.1.4] - 2023-10-13

### Fixed

- We removed redundant code to improve widget load time in the browser.

## [1.1.3] - 2023-08-22

### Fixed

- We fixed an issue with keyboard input for "form" widgets when they were put into a tree node. Up to this version, pressing "space" or "enter" in widgets like ‘Text box’ or ‘Text area’ was not handled properly, and keyboard input was ignored. The new version should have no issues with keyboard input in child widgets.

- We fixed an issue with the open/close state for the tree node. This issue was visible when any clickable widget was used to customize the tree node header. Starting from this version, you can choose which part of the header (icon or whole header), when clicked, triggers a collapsed or expanded state for the node.

### Breaking changes

- We changed the widget HTML. As a result, some CSS selectors may be affected. Please check your custom styles (if used) after updating to this version.

### Added

- We added the new property "Open node when". This property controls which element (an icon or a whole header), once clicked, will expand or collapse the node.

## [1.1.2] - 2023-08-10

### Fixed

- We fixed Atlas icon unable to be shown on tree node.

- We fixed an issue where tree child not directly refreshed after updating the data.

## [1.1.1] - 2023-05-26

### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

- We changed colors in the structure mode preview for dark and light modes.

## [1.1.0] - 2021-12-23

### Added

- We added dark mode to Structure mode preview.

- We added dark icons for Tile and List view.

## [1.0.2] - 2021-12-03

### Fixed

- We fixed an issue that causes design properties and styles to not be applied to the widget in Design mode & Studio.

## [1.0.1] - 2021-10-13

### Changed

- We made the "Enable advanced options" available only for Studio users, keeping all the advanced features available by default in Studio Pro.

## [1.0.0] - 2021-09-28

### Added

- We added possibility to structure data representing a tree view.
