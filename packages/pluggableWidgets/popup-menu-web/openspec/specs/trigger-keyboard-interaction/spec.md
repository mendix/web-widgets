# trigger-keyboard-interaction Specification

## Purpose
TBD - created by archiving change fix-popup-menu-keyboard-accessibility. Update Purpose after archive.
## Requirements
### Requirement: Keyboard opens the menu from the trigger

Trigger content is treated as a black box. It is assumed to be focusable and to let key events propagate to the trigger. Under that assumption, when focus is on the trigger content, the widget SHALL open the menu in response to Enter, Space, Arrow Down and Arrow Up, in both "Open on: Click" and "Open on: Hover" modes. This SHALL hold even if the content calls `preventDefault()` on the key event. The widget MUST NOT modify the trigger content, and MAY only check whether the key event's target is a text-entry element. When it is (text input, textarea, select or contenteditable), Enter and Space SHALL go to that element and MUST NOT toggle the menu; Arrow Down and Arrow Up still open it. A single key press SHALL open the menu exactly once. It MUST NOT open and immediately close it, for example because of a follow-up synthetic click.

#### Scenario: Enter opens the menu

- **WHEN** the trigger content has keyboard focus and the menu is closed
- **AND** the user presses Enter
- **THEN** the menu opens

#### Scenario: Space opens the menu

- **WHEN** the trigger content has keyboard focus and the menu is closed
- **AND** the user presses Space
- **THEN** the menu opens and the page does not scroll

#### Scenario: Arrow Down opens the menu

- **WHEN** the trigger content has keyboard focus and the menu is closed
- **AND** the user presses Arrow Down
- **THEN** the menu opens

#### Scenario: Content prevents default but propagates

- **WHEN** the trigger content is a button whose keydown handler calls `preventDefault()` on Enter/Space and lets the event propagate (e.g. a Mendix Action Button without an action)
- **AND** the user presses Enter or Space while it has focus
- **THEN** the menu opens

#### Scenario: Native button trigger does not double-toggle

- **WHEN** the trigger content is a native `<button>`
- **AND** the user presses Enter or Space while it has focus
- **THEN** the menu is open after the key press completes

#### Scenario: Text box in the trigger keeps Enter and Space

- **WHEN** the trigger content contains a text box that has focus
- **AND** the user types text including spaces, or presses Enter
- **THEN** the text box receives the input and keeps focus
- **AND** the menu does not open

#### Scenario: Arrow Down opens the menu from a text box

- **WHEN** the trigger content contains a text box that has focus
- **AND** the user presses Arrow Down
- **THEN** the menu opens and its first item has focus

#### Scenario: Clicking a text box in the trigger keeps focus there

- **WHEN** "Open on" is "Click" and the trigger content contains a text box
- **AND** the user clicks into the text box
- **THEN** the menu opens
- **AND** focus stays in the text box, so the user can type

#### Scenario: Hover-mode menu opens from keyboard

- **WHEN** "Open on" is set to "Hover" and the trigger content has keyboard focus
- **AND** the user presses Enter, Space or Arrow Down
- **THEN** the menu opens

### Requirement: Focus moves into the menu on keyboard open

When the menu is opened from the keyboard, focus SHALL move into the menu. Enter, Space and Arrow Down SHALL focus the first enabled item. Arrow Up SHALL focus the last enabled item.

#### Scenario: Focus first item

- **WHEN** the user opens the menu with Enter, Space or Arrow Down
- **THEN** the first menu item has focus

#### Scenario: Focus last item

- **WHEN** the user opens the menu with Arrow Up
- **THEN** the last menu item has focus

#### Scenario: Dividers are skipped for initial focus

- **WHEN** the first configured basic item is a divider
- **AND** the user opens the menu with Arrow Down
- **THEN** the first non-divider item has focus

### Requirement: Pointer opening places focus

When the menu is opened by clicking the trigger ("Open on: Click"), focus SHALL move to the first enabled item. When the menu is opened by hovering ("Open on: Hover"), focus MUST NOT move. The user can reach the items by pressing Tab or Arrow Down from the trigger.

#### Scenario: Click open focuses first item

- **WHEN** "Open on" is "Click"
- **AND** the user clicks the trigger
- **THEN** the menu opens and the first item has focus

#### Scenario: Hover open does not steal focus

- **WHEN** "Open on" is "Hover" and focus is on the trigger
- **AND** the pointer enters the trigger and the menu opens
- **THEN** focus stays on the trigger
- **WHEN** the user presses Tab
- **THEN** the first menu item has focus

### Requirement: Escape closes the menu containing focus

Escape SHALL close the menu that contains focus. At the top-level menu, it SHALL return focus to the focusable element inside the trigger that had focus before opening. Escape pressed while focus is on the trigger with the menu open SHALL close the menu and keep focus on the trigger. Escape pressed while focus is outside the widget (trigger and menu) MUST NOT close the menu and MUST NOT move focus. Escape handled by the menu MUST NOT propagate to other Escape handlers (e.g. a Mendix pop-up page).

#### Scenario: Escape returns focus to trigger

- **WHEN** the top-level menu is open and focus is on one of its items
- **AND** the user presses Escape
- **THEN** the menu closes
- **AND** the trigger element that had focus before opening has focus

#### Scenario: Escape on trigger closes

- **WHEN** the menu is open and focus is on the trigger
- **AND** the user presses Escape
- **THEN** the menu closes and focus stays on the trigger

#### Scenario: Escape with focus outside the widget

- **WHEN** the menu is open and focus is on an element outside the widget
- **AND** the user presses Escape
- **THEN** the menu stays open and focus doesn't move

#### Scenario: Escape inside a menu on a pop-up page

- **WHEN** the widget is on a Mendix pop-up page and focus is on a menu item
- **AND** the user presses Escape
- **THEN** only the menu closes, not the pop-up page

### Requirement: Enter/Space on trigger toggles

Pressing Enter or Space on the trigger while the menu is open SHALL close it and keep focus on the trigger.

#### Scenario: Toggle closed

- **WHEN** the menu is open and focus is on the trigger
- **AND** the user presses Enter
- **THEN** the menu closes

### Requirement: Tab closes the menu and moves on

Tab and Shift+Tab SHALL follow the browser's native tab order. Only one menu item per menu level is in the tab order (roving tabindex), so Tab and Shift+Tab never move between menu items. Focusable elements inside custom item content are not managed by the menu and stay in the native tab order. When focus moves from a menu item to an element outside the widget, the entire menu hierarchy SHALL close. Shift+Tab from a menu item at any level SHALL close the entire menu hierarchy and move focus to the trigger element.

#### Scenario: Tab leaves the menu

- **WHEN** the menu is open and focus is on a menu item
- **AND** the user presses Tab
- **THEN** the menu closes
- **AND** focus moves to the next focusable element after the widget in page order

#### Scenario: Tab reaches focusable content inside an item

- **WHEN** advanced mode is on and a custom item contains a native `<button>`
- **AND** focus is on that item
- **AND** the user presses Tab
- **THEN** the inner button has focus and the menu stays open

#### Scenario: Shift+Tab returns to trigger

- **WHEN** the menu is open and focus is on a menu item
- **AND** the user presses Shift+Tab
- **THEN** the menu closes and the trigger element has focus

#### Scenario: Shift+Tab from a submenu closes every level

- **WHEN** a submenu is open and focus is on one of its items
- **AND** the user presses Shift+Tab
- **THEN** the submenu and all its parent menus close
- **AND** the root trigger element has focus

#### Scenario: Clicking the trigger still toggles the menu

- **WHEN** the menu was opened by click and focus is on a menu item
- **AND** the user clicks the trigger again
- **THEN** the menu closes and does not reopen

### Requirement: A menu without visible items does not open

When no item is visible (every item is hidden by its visibility expression, or basic mode has only dividers), the menu SHALL NOT open from the keyboard, a click, hover or the Menu toggle. The trigger SHALL keep `aria-expanded="false"`, and no `role="menu"` element SHALL be rendered. An open attempt while the menu is empty MUST NOT make the menu open later when an item becomes visible.

#### Scenario: All items hidden

- **WHEN** every item is hidden
- **AND** the user presses Enter on the trigger or clicks it
- **THEN** the menu does not open, the trigger has `aria-expanded="false"`, and focus stays on the trigger

#### Scenario: Only dividers

- **WHEN** basic mode has only dividers visible
- **AND** the user presses Enter on the trigger
- **THEN** the menu does not open

#### Scenario: Item becomes visible after an open attempt

- **WHEN** the user pressed Enter on the trigger while every item was hidden
- **AND** an item becomes visible afterwards
- **THEN** the menu stays closed until the user opens it again

### Requirement: Trigger exposes popup state to assistive technology

The first button or link inside the trigger content SHALL expose `aria-haspopup="menu"`, `aria-expanded` (`true`/`false`) and, while open, `aria-controls` referencing the menu. When the trigger content has no button or link, the trigger wrapper SHALL expose them instead. The menu SHALL be labelled by the trigger wrapper via `aria-labelledby`. The widget MUST NOT add any other attributes to elements inside the trigger content, and MUST remove the ones it added when it unmounts.

#### Scenario: Expanded state reflects visibility

- **WHEN** the menu is closed
- **THEN** the trigger button has `aria-haspopup="menu"` and `aria-expanded="false"`, and the trigger wrapper has neither
- **WHEN** the menu is opened
- **THEN** the trigger button has `aria-expanded="true"` and `aria-controls` referencing the menu element id

#### Scenario: Trigger content is replaced

- **WHEN** the Mendix client replaces the trigger button with another one (e.g. conditional visibility)
- **THEN** the new button has `aria-haspopup="menu"` and the current `aria-expanded`

#### Scenario: Trigger without a button

- **WHEN** the trigger content is a text box
- **THEN** the trigger wrapper has `aria-haspopup="menu"` and `aria-expanded`, and the text box has neither

#### Scenario: Nested menu trigger

- **WHEN** a Pop-up Menu is nested in a custom item
- **THEN** neither its trigger wrapper nor its trigger content has `aria-haspopup` or `aria-expanded`; the parent item carries them

#### Scenario: Menu has accessible name

- **WHEN** the menu is open
- **THEN** the menu has `aria-labelledby` referencing the trigger wrapper

