---
name: progress-bar
description: How to configure the Progress Bar widget (com.mendix.widget.custom.progressbar.ProgressBar). Use when adding or changing a progress bar, completion bar, percentage bar, or a horizontal indicator of how far a value is within a range.
---

# Progress Bar

Shows a current value within a minimum to maximum range as a horizontal bar. Values come from fixed numbers, attributes, or expressions.

## When to use

- Use Progress Bar to show progress or completion of a task, order, or step as a bar.
- Prefer Progress circle when the user asks for a round or circular indicator, or a value above the maximum must be shown without an error.
- Prefer Slider or Range slider when the user must change the value.
- Prefer a bar chart or column chart to compare several values.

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
- `dynamicCurrentValue` = a Decimal, Integer or Long attribute, for example the number of completed steps
- `dynamicMinValue`, `dynamicMaxValue` = attributes holding the range, for example 0 and the total steps
- `showLabel` = `true`, `labelType` = `percentage`

### Range from an expression

- `type` = `expression`
- `expressionCurrentValue` = an expression on the context object, for example `$currentObject/Completed`
- `expressionMinValue` = `0`, `expressionMaxValue` = an expression such as `$currentObject/Total`
- Each expression must return a Decimal.

### Bar with a text label

- `showLabel` = `true`, `labelType` = `text`
- `labelText` = a text template, for example `{1} of {2} done` with parameters bound to attributes

### Widgets as the label

- `showLabel` = `true`, `labelType` = `custom`
- Place the widgets in `customLabel`.

## Rules

- `type` = `dynamic` or `expression` need a context object (data view, list view or data grid row). All three of its current, minimum and maximum properties are required.
- With `type` = `static`, `staticCurrentValue` must be between `staticMinValue` and `staticMaxValue`. The values are integers.
- At runtime the bar shows an error when the current value is below the minimum or above the maximum, or when the maximum is below the minimum.
- `labelType`, `labelText` and `customLabel` apply only when `showLabel` = `true`. `labelText` applies only to `labelType` = `text`, `customLabel` only to `labelType` = `custom`.
- When the Size design property (Appearance) is Small, text and percentage labels show as a tooltip and `customLabel` is ignored.
- Set `ariaLabel` to what the bar measures, for example `Upload progress`. Screen readers use it as the name of the bar. It defaults to `Progress`; don't leave it empty.
- `onClick` makes the bar clickable. Leave it empty for a display-only bar.
- Bar color, striped bar and size are Appearance design properties, not widget properties.
