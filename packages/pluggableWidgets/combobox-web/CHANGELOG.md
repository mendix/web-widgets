# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking changes

- The combo box now requires Mendix 11.18 or newer.

- We moved the "Caption for select all", the "Clear selection button" and "Remove value button" aria labels and the accessibility status messages of the combo box to system texts. You translate and change them once for the whole app in the system texts editor, and you can override them for a single combo box. When you update the widget in Studio Pro 11.18 or newer, the values you set for these properties stay as overrides on each combo box, except the "Selected value" and "Options available" status messages. Studio Pro drops those two values, because they lack the `{1}` the new texts need, so set them again as system texts or overrides.

- In the "Selected value" and "Options available" status messages, `{1}` now marks where the selected values and the number of options go, for example "Selected value: {1}".

### Changed

- The "No options selected." status message is now a system text, so you can translate it. Before, it was always in English.
- The "… has been selected." and "… has been removed." status messages are now system texts, so screen readers announce them in the app language. Before, they were always in English. `{1}` marks where the option goes.

### Fixed

- We fixed an issue where a combo box with static values kept showing its previous selection after the attribute was cleared by a microflow or nanoflow.
- We fixed an issue where a combo box with a database data source and no target attribute showed no value when it was shown again, even though an item was still selected in its data source.
- We fixed an issue where screen readers heard the selected values of a multi-selection combo box run together, for example "Limited,Eco". They are now separated by a comma and a space.
- We fixed an issue where the "… has been removed." status message of a multi-selection combo box was replaced at once by the "Selected value" message, so screen readers could miss which value was removed.

## [2.11.1] - 2026-12-10

### Fixed

- We fixed an issue where a long selected value made the combobox wider than its container, for example in an Auto-fill layout grid column. The value is now truncated with an ellipsis again.

## [2.11.0] - 2026-12-01

### Added

- We added the "No options available" accessibility status message. Screen readers announce it when no options match and "No options text" is empty.

### Changed

- We hid the "Placeholder text" property when the combobox type is set to Boolean, since boolean attributes can never be empty and the placeholder has no effect.

### Fixed

- We fixed an issue where pages with many combo boxes became slow to scroll.

- We improved the screen reader experience of the combobox. The arrow icon is no longer announced as an image, and an empty combobox no longer exposes an empty option to screen reader users.

- We fixed an issue where a "No options text" made only of spaces showed an empty option that screen readers could still reach.

- We fixed an issue where the clear and remove value buttons had no accessible name when their aria labels were empty. They now fall back to "Clear selection" and "Remove value".

## [2.10.0] - 2026-09-21

### Fixed

- We fixed an issue where selecting all of the typed text in a multi-select combobox and pressing Backspace did not permanently clear it, so the text reappeared after clicking away and back into the combobox.

- We fixed an issue where removing a selected item of a multi-select combobox with Backspace or Delete moved keyboard focus out of the combobox, unless the removed item was the last one. Focus now stays on the selected items so you can keep navigating and removing them with the keyboard.

- We improved the reliability of the `On change` action.

## [2.9.0] - 2026-07-24

### Fixed

- We fixed an issue where the custom editability condition (`never` or `conditionally`) was ignored when the combobox attribute was present and editable.

- We fixed an issue where the editability setting was inverted: setting editability to `false` allowed editing, and setting it to `true` prevented editing. The editability condition expression now behaves correctly: `true` means editable, `false` means read-only.

### Breaking changes

- The editability fix above is a potential breaking change. Apps that worked around the bug by inverting their editability expression will now have the opposite (incorrect) behavior after upgrading. Review any combobox widgets using a custom editability expression and remove the inversion workaround, otherwise fields may unexpectedly become editable or read-only.

## [2.8.2] - 2026-07-17

### Fixed

- We fixed an issue where the combobox menu jumped around and flickered between opening above and below the input.

- We fixed an issue where the combobox collapsed to 1px width when placed inside a flex row container with `align-items: center`.

- We fixed an issue where the widget crashed when using the "On filter input change" action with the new string behavior enabled.

### Changed

- The combobox menu now keeps a stable position and, when there is not enough space, shrinks and scrolls instead of overflowing the viewport.

## [2.8.1] - 2026-04-30

### Fixed

- We fixed an issue where the combobox in database mode did not update its displayed value when the attribute was changed externally (e.g., via a popup combobox).

## [2.8.0] - 2026-03-09

### Added

- We introduced a new "On change" action in Database mode that fires only when the selection changes, unlike the previous behavior that fired on initialization.

### Changed

- We renamed the "On change" action in Database mode to "On selection" to better describe its actual behavior (fires on initialization and selection changes).

## [2.7.2] - 2026-01-28

### Fixed

- We fixed an issue with filter input not being visible in some cases.

- We fixed an issue with Backspace key clearing input even though Clearable setting was set to false.

## [2.7.1] - 2026-01-26

### Fixed

- We fixed an issue with filter input in single selection mode being disabled in some cases.

### Changed

- We made it possibly to clear the selection in single selection mode with Backspace key.

- We improved keyboard navigation for multi selection with

## [2.7.0] - 2026-01-14

### Changed

- We improved behaviour of single selection with custom content.

## [2.6.2] - 2025-10-29

### Fixed

- We fixed an issue where right-to-left text orientation would cause layout and spacing issues.

## [2.6.1] - 2025-10-08

### Fixed

- We fixed an issue where validation was not connected to combobox, causing issues for screenreaders.

## [2.6.0] - 2025-09-26

### Changed

- Moved the debounce interval for filtering operations from the Events tab to Advanced tab.

## [2.5.1] - 2025-09-19

### Fixed

- We fixed an issue where combobox failed to render a proper width on auto-fit container.

- We fixed an issue with combobox unnecessary applying filtering.

- We fixed an issue where combobox lazy load is not working on initial load.

### Added

- We added the option to configure a debounce interval for datasource filter operations as well.

## [2.5.0] - 2025-08-12

### Added

- We added a new "On change filter input" event that triggers when users type in the combobox filter field, passing the current filter text as an action variable to enable custom nanoflows/microflows for dynamic filtering scenarios.

## [2.4.3] - 2025-07-22

### Fixed

- We fixed an issue where combobox would show aria-labelledby even when no label was added.

- We added the option to fill an aria-label for the combobox.

- We fixed an issue where combobox failed to reload if user typed too fast on lazy load.

## [2.4.2] - 2025-06-10

### Fixed

- We fixed an issue where combobox selection was reset during search operations (requires Mendix 10.21 or above).

## [2.4.1] - 2025-06-06

### Fixed

- We fixed an issue where events from element in footer not directly triggered when input being focused.

## [2.4.0] - 2025-05-19

### Fixed

- We fixed an issue where database selection does not trigger when set to empty value from external logic.

### Breaking changes

- We implement custom editability configuration to support readOnly mode if there are no target attribute for database source. This changes is only affecting editability configuration for Database data source with no stored value.

## [2.3.1] - 2025-05-08

### Changed

- We improved the combobox behavior by disabling the Select All checkbox when no items are available.

## [2.3.0] - 2025-03-19

### Changed

- The type of the "Aria required" setting has been changed from a boolean to an expression. When the widget is updated, the previously set value is reset to false.

## [2.2.0] - 2025-02-04

### Added

- We added a new "Selected items sorting" property to set the display order of the selected items. "Caption" based sorting display for selected items now possible for combobox with multiple selection.

### Changed

- Database multi selection will no longer display selected value sorted by the caption. The default behavior is to display them based on selection order, unless the new "Selected items sorting" configurations are set to "Caption".

## [2.1.4] - 2025-01-29

### Fixed

- We fixed an issue where combobox does not show initial caption correctly for database source.

- We fixed an issue where combobox caption expression does not load correctly.

### Changed

- We remove default value from database source configuration.

## [2.1.3] - 2024-12-11

### Fixed

- We fixed an issue where placeholder failed to shown on database source.

## [2.1.2] - 2024-12-09

### Fixed

- We fixed an issue where onchange event on database source triggered directly onload.

- We fixed an issue where selected value sometimes shows unavailable text on lazy loaded content.

## [2.1.1] - 2024-11-15

### Fixed

- We fixed an issue where database optional value attribute breaks on runtime when not being set.

- We fixed an issue where custom content not shown on design preview and runtime for database datasource.

## [2.1.0] - 2024-10-29

### Added

- We added support for attribute with **Long** type.

### Changed

- We make **Value** no longer required if the **Target attribute** is not set for database datasource.

- We restructure **Attribute** group configuration and rename it as **Store value**.

## [2.0.2] - 2024-10-03

### Fixed

- We fixed an issue where the onChange event was not being triggered when selecting an item for the first time.

- We fixed an issue where the combo box values would not refresh after toggling its read-only state.

## [2.0.1] - 2024-08-16

### Fixed

- We fixed an issue with the toolbar visibility when a combobox menu overlays it.

## [2.0.0] - 2024-08-09

### Added

- We added the ability to auto label combobox, based on the set attributes.

- We implement the selection API for combobox that use database datasource, which allows the widget selection to be listened into.

### Fixed

- We fixed a11y issue where aria-required not applied in the widget.

## [1.6.3] - 2024-08-07

### Added

- We added a new filter type, 'Contains (exact),' as an option to provide a more strict search ranking.

## [1.6.2] - 2024-07-16

### Changed

- Due to technical limitation, it is not possible to use lazy load on caption type = expression. Thus, we removed lazy loading for this configuration.

## [1.6.1] - 2024-06-28

### Changed

- We changed the default value for lazy loading. From now on, lazy loading will be true by default.

- We fixed an issue where in some cases the clear button is rendered outside of a combobox.

## [1.6.0] - 2024-06-19

### Changed

- We changed how input filtering works for lazy loading. if set to true, then the filter will works by retrieving directly from datasource, otherwise it works by scanning the current loaded data.

### Added

- We added Spinner and Skeleton loaders in addition to lazy loading feature. The default loader is spinner, and skeleton can also be selected. This improves UX when loading more content.

- We added lazy loading feature. By default it is turned off. When turned on, the items will be loaded in batches when scrolling.

### Breaking changes

- The Combo box now uses Atlas variables for its styling. This may change how the widget looks depending on the custom variables.

## [1.5.0] - 2024-05-06

### Added

- We added readonly style to the combobox configuration.

## [1.4.0] - 2024-04-19

### Changed

- We made accessibility text as optional.

- We are no longer retrieving full dropdown options list if the combobox is readonly.

### Added

- We improved accessibility on combobox by removing a duplicated aria-expanded from combobox widget.

### Fixed

- We fixed an issue with the sorting of the displayed selected items in Multi Selection, where the sorting of selected items did not match the sorting in the menu.

## [1.3.1] - 2024-04-08

### Fixed

- We fixed scrollbar click issue causing combobox to close.

## [1.3.0] - 2024-04-03

### Fixed

- We fixed sorting on combobox, now the sorting follows the default when the combobox opens, and follow a sorted ranking when any input is given.

- We fixed focusable element not able to have focus if being placed on custom footer.

### Added

- We added static values feature support.

## [1.2.0] - 2024-02-27

### Fixed

- We fixed no options text not shown on single selection.

### Changed

- We made a minor change on the configuration labels.

### Added

- We added database list feature support.

## [1.1.3] - 2024-01-22

### Fixed

- We fixed dropdown options directly closing when clicking on scrollbar if placed in popup dialog

## [1.1.2] - 2024-01-19

### Fixed

- We fixed selected options not showing for custom content type "yes"

## [1.1.1] - 2024-01-15

### Changed

- We changed **Select/Unselect button** caption into **Show Select all** for easier understanding

## [1.1.0] - 2024-01-14

### Added

- We added a new property named **Show footer**, enabling the Combobox widget to display a footer within its menu. When **Show footer** is set to **Yes**, developers can include custom footer content such as text, buttons, links, etc.

- We added a new property named **Select/Unselect button**, enabling the Combobox widget to display a select/unselect all button on the top of the menu list.

### Fixed

- Sorting of the search results now follow the sort order set for Selectable objects.

- We removed the clear button on selected item labels in read-only state.

- We fixed the positioning of the menu when it is flipped and collides with top of the viewport.

- We fixed single selection combo box losing focus after selecting an item.
