---
name: progress-circle
description: How to configure the Progress circle widget (com.mendix.widget.custom.progresscircle.ProgressCircle). Use when adding or changing a progress circle, circular progress, progress ring, donut-style percentage, or a round indicator of how far a value is within a range.
---

# Progress circle

Shows a current value within a minimum to maximum range as a circle that fills up. Values come from fixed numbers, attributes, or expressions.

## When to use

- Use Progress circle to show progress or completion as a round indicator, for example on a dashboard tile.
- Use Progress circle when the value can go above the maximum (for example 120% of a target) and should still be shown.
- Prefer Progress Bar when the user asks for a horizontal bar.
- Prefer Slider when the user must change the value.
- Prefer a pie or doughnut chart to show the share of several categories.

## Choosing the value source

Decide `type` first. The current, minimum and maximum values all come from the same source.

| The user wants...                          | `type`       | Then set                                                             |
| ------------------------------------------ | ------------ | -------------------------------------------------------------------- |
| Fixed numbers written at design time       | `static`     | `staticCurrentValue`, `staticMinValue`, `staticMaxValue`             |
| Values from attributes of the context      | `dynamic`    | `dynamicCurrentValue`, `dynamicMinValue`, `dynamicMaxValue`          |
| Values computed from a formula or constant | `expression` | `expressionCurrentValue`, `expressionMinValue`, `expressionMaxValue` |

## Recipes

### Progress from an attribute, as a percentage

- `type` = `dynamic`
- `dynamicCurrentValue` = a Decimal, Integer or Long attribute
- `dynamicMinValue`, `dynamicMaxValue` = attributes holding the range
- `showLabel` = `true`, `labelType` = `percentage`

### Target that can be exceeded

- `type` = `dynamic` or `expression`, with the target as maximum
- `allowValueAboveMax` = `true`
- `showLabel` = `true`, `labelType` = `percentage`. Without these no label is shown.
- The circle stays full, the percentage label shows the real value (for example 120%), and the widget gets the class `widget-progress-circle-overflow` for styling.

### Range from an expression

- `type` = `expression`
- `expressionCurrentValue` = an expression such as `$currentObject/Completed`
- `expressionMinValue` = `0`, `expressionMaxValue` = an expression such as `$currentObject/Total`
- Each expression must return a Decimal.

### Text or widgets in the circle

- `showLabel` = `true`
- Text: `labelType` = `text`, `labelText` = a text template, for example `{1} tasks left`
- Widgets: `labelType` = `custom`, place the widgets in `customLabel`.

## Rules

- `type` = `dynamic` or `expression` need a context object (data view, list view or data grid row). All three of its current, minimum and maximum properties are required.
- With `type` = `static`, `staticCurrentValue` must be at least `staticMinValue`, and at most `staticMaxValue` unless `allowValueAboveMax` = `true`. The values are integers.
- At runtime the widget shows an error when the current value is below the minimum, when the maximum is below the minimum, or when the current value is above the maximum and `allowValueAboveMax` = `false`.
- `labelType`, `labelText` and `customLabel` apply only when `showLabel` = `true`. `labelText` applies only to `labelType` = `text`, `customLabel` only to `labelType` = `custom`.
- Set `ariaLabel` to what the circle measures, for example `Upload progress`. Screen readers use it as the name of the circle. It defaults to `Progress`; don't leave it empty.
- `onClick` makes the widget clickable. Leave it empty for a display-only circle.
- Circle color and thickness (Size) are Appearance design properties, not widget properties.
