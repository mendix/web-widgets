## ADDED Requirements

### Requirement: Cut-off text in the field is available in a tooltip

When the text shown in the Combobox field is cut off, the Combobox SHALL show the full text in a tooltip while the pointer is over the widget or the input has keyboard focus. This SHALL apply to every mode that shows plain text in the field: the caption of a single select, including one with custom content set to "List items only", the joined captions of a multi select shown as text, and the placeholder.

#### Scenario: Hovering a cut-off caption

- **WHEN** a single-select Combobox shows a caption that is wider than the field and the user rests the pointer on the field
- **THEN** a tooltip shows the full caption

#### Scenario: Moving keyboard focus to a cut-off caption

- **WHEN** a single-select Combobox shows a caption that is wider than the field and the user moves focus to it with Tab
- **THEN** a tooltip shows the full caption and the menu stays closed

#### Scenario: Multi select shown as text

- **WHEN** a multi-select Combobox shows its selected items as text, the joined captions are wider than the field, and the user hovers or focuses it
- **THEN** a tooltip shows all selected captions

#### Scenario: Cut-off placeholder

- **WHEN** nothing is selected, the placeholder is wider than the field, and the user hovers or focuses the Combobox
- **THEN** a tooltip shows the full placeholder

#### Scenario: Combobox in a Data Grid 2 cell

- **WHEN** a Combobox in a Data Grid 2 cell shows a caption that is wider than the field and the user hovers or focuses it
- **THEN** the tooltip shows the full caption and is not clipped by the cell, the row or the grid

### Requirement: No tooltip when nothing is cut off

The Combobox SHALL NOT show the tooltip when the text fits in the field. It SHALL NOT show it for selected items shown as labels or for custom content shown in the field.

#### Scenario: Caption that fits

- **WHEN** the caption fits in the field and the user hovers or focuses the Combobox
- **THEN** no tooltip appears

#### Scenario: Field became wider

- **WHEN** a caption was cut off, the field then becomes wide enough to show it in full, and the user hovers or focuses the Combobox again
- **THEN** no tooltip appears

#### Scenario: Selected items shown as labels

- **WHEN** a multi-select Combobox shows its selected items as labels and the user hovers or focuses it
- **THEN** no tooltip appears

#### Scenario: Custom content in the field

- **WHEN** a Combobox has custom content set to "Yes" and an item selected, and the user hovers or focuses it
- **THEN** no tooltip appears

### Requirement: Read-only fields show the tooltip on hover

A read-only Combobox SHALL show the tooltip for cut-off text on hover, in both read-only styles. It SHALL NOT gain a tab stop for the tooltip.

#### Scenario: Hovering a read-only field

- **WHEN** a read-only Combobox, with read-only style "Control" or "Content only", shows a caption that is wider than the field and the user rests the pointer on it
- **THEN** a tooltip shows the full caption

#### Scenario: Tabbing past a read-only field

- **WHEN** the user moves through the page with Tab
- **THEN** focus skips the read-only Combobox, as it does without the tooltip

### Requirement: The tooltip stays until it is no longer wanted

The tooltip SHALL stay visible while the pointer is over the widget or the tooltip, or the input has keyboard focus. It SHALL close when neither is true any more, when the menu opens, when the user presses Escape or a mouse button, and when the text in the field changes. After it was closed in one of the last four ways, it SHALL NOT come back until the pointer enters the widget again or the input gets focus again. A resting pointer that ends up over the widget only because the tooltip or the menu opened under it SHALL NOT count as hovering.

#### Scenario: Moving the pointer onto the tooltip

- **WHEN** the tooltip is open through hover and the user moves the pointer from the field onto the tooltip
- **THEN** the tooltip stays open

#### Scenario: Leaving the widget

- **WHEN** the tooltip is open and the pointer and keyboard focus are both outside the widget
- **THEN** the tooltip closes

#### Scenario: Opening the menu

- **WHEN** the tooltip is open and the user opens the menu with the mouse, with an arrow key or by typing
- **THEN** the tooltip closes and does not cover the menu

#### Scenario: Picking an option

- **WHEN** the user picks an option with a long caption, so the menu closes and focus stays in the input
- **THEN** no tooltip appears until the pointer enters the widget again or the input gets focus again

#### Scenario: Tooltip opens under a resting pointer

- **WHEN** the tooltip opens through keyboard focus, over a pointer that isn't moving, and the user then tabs away
- **THEN** the tooltip closes

#### Scenario: Menu opens under a resting pointer

- **WHEN** the user opens the menu with the keyboard, over a pointer that isn't moving, and picks an option with a long caption
- **THEN** no tooltip appears when the menu closes

#### Scenario: Pressing Escape

- **WHEN** the tooltip is open, the menu is closed and the user presses Escape
- **THEN** the tooltip closes, focus stays where it was and the selection does not change

#### Scenario: Focusing with the mouse

- **WHEN** the user clicks a Combobox with a cut-off caption
- **THEN** the menu opens and the click does not open the tooltip

#### Scenario: Value changes while the tooltip is open

- **WHEN** the tooltip is open and the selected value changes, for example through a microflow or the clear button
- **THEN** the tooltip closes and never shows the previous text next to the new value

### Requirement: The tooltip is exposed to assistive technology

The tooltip SHALL have the role `tooltip`, and while it is open the input SHALL reference it with `aria-describedby`. The reference SHALL be added to an existing description, such as the validation message, and SHALL be removed when the tooltip closes. The tooltip SHALL NOT take focus.

#### Scenario: Input described by the tooltip

- **WHEN** the tooltip opens because the input gets keyboard focus
- **THEN** the accessible description of the input contains the full caption

#### Scenario: Field with a validation message

- **WHEN** the Combobox shows a validation message and the tooltip opens
- **THEN** the accessible description of the input contains both the validation message and the full caption

#### Scenario: Tooltip closed

- **WHEN** the tooltip is closed
- **THEN** the input does not reference a tooltip
