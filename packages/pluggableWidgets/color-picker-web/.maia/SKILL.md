---
name: color-picker
description: How to configure the Color picker widget (com.mendix.widget.custom.colorpicker.ColorPicker). Use when adding or changing a color picker, color selector, color swatch, palette or hex color input on a String attribute.
---

# Color picker

Lets the user pick a color and stores it as text (hex, rgb or rgba) in a String attribute. Shows as a button that opens a picker, a text box with a button, or a picker shown inline.

## When to use

- Use Color picker when the user chooses a color for a record, for example a category or label color.
- Prefer a text box when the color is typed and never picked visually.
- Do not use Color picker for named colors such as `red`. The attribute must hold a hex, rgb or rgba value.

## Choosing the display mode

| The user wants...                            | `mode`    |
| -------------------------------------------- | --------- |
| A color button that opens a picker (default) | `popover` |
| A text box with the color code and a button  | `input`   |
| The picker always visible on the page        | `inline`  |

## Recipes

### Basic color picker

- `colorAttribute` = a String attribute of the context object
- `mode` = `popover`

### Picker style, format and palette

- `advanced` = `true`, so these properties show in Studio Pro.
- `type` = the picker style, for example `chrome`, `sketch` (default), `swatches` or `twitter`
- `format` = `hex` (default), `rgb` or `rgba`. Use `rgba` when the user needs transparency.
- `defaultColors` = one item per preset color, each with `color` = a value in the chosen `format`, for example `#d0d0d0`, `rgb(115,159,159)` or `rgba(195,226,226,1)`.

### React to a new color

- `onChange` = the action to run after the user picks a color.
- With `mode` = `input`, `onChange` runs on every keystroke in the text box (typing `#ff0000` runs it 7 times). Use `popover` or `inline` when the action is expensive.

## Rules

- The widget needs a context object. `colorAttribute` must be a String attribute.
- `type`, `format` and `defaultColors` show in Studio Pro only when `advanced` = `true`. Set `advanced` = `true` whenever you change one of them.
- `defaultColors` applies only when `type` = `block`, `sketch`, `circle`, `compact` or `twitter`.
- Each `color` in `defaultColors` must match the chosen `format`. Studio Pro shows no error for a preset in another format; the page shows an alert at runtime.
- Write `color` as plain text, not as an expression: `#d0d0d0`, not `'#d0d0d0'`.
- `invalidFormatMessage` is hidden in Studio Pro when `mode` = `inline`, but the inline picker still shows it. In the message, `:colors:` is replaced by a sample of the expected format.
