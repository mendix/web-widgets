---
name: slider
description: How to configure the Slider widget (com.mendix.widget.custom.slider.Slider). Use when adding or changing a slider, range input, track or drag handle that sets one number (Integer, Long or Decimal attribute).
---

# Slider

Lets the user set one number by dragging a handle along a track between a minimum and a maximum. Minimum, maximum and step size can each be a fixed number, an attribute, or an expression.

## When to use

- Use Slider when the user sets one number within known limits, for example a percentage, a volume, or a score from 0 to 10.
- Prefer Range Slider when the user sets a lower and an upper value (a range).
- Prefer a text box when the user must type an exact value, or when there are no clear limits.
- Prefer Rating when the user rates something with stars or icons.

## Recipes

### Number between fixed limits

- `valueAttribute` = an Integer, Long or Decimal attribute of the context object
- `minValueType` = `static`, `staticMinimumValue` = the lower limit (default 0)
- `maxValueType` = `static`, `staticMaximumValue` = the upper limit (default 100)

### Limits from attributes or expressions

- `minValueType` = `dynamic`, `minAttribute` = a numeric attribute of the context object
- Or `minValueType` = `expression`, `expressionMinimumValue` = an expression that returns a Decimal, for example `$currentObject/Budget * 0.5`
- Same for the maximum: `maxValueType`, with `maxAttribute` or `expressionMaximumValue`.

### Step size, markers and tooltip

- `stepSizeType` = `static`, `stepValue` = the step (default 1). Or `dynamic` with `stepAttribute`, or `expression` with `expressionStepSize`.
- `noOfMarkers` = number of intervals between labelled ticks (0 hides them). `noOfMarkers` = 5 gives 6 labels, at the minimum, the maximum and 4 points between.
- `decimalPlaces` = decimals in the marker labels and in a tooltip with `tooltipType` = `value`. It doesn't apply to a `customText` tooltip; format the number in the text template instead.
- `showTooltip` = `true`, `tooltipType` = `customText`, `tooltip` = a text template, for example `{1} %` with the value attribute as parameter.
- `tooltipAlwaysVisible` = `true` to keep the tooltip shown.

### Vertical slider

- `orientation` = `vertical`
- `heightUnit` = `pixels`, `height` = for example `200`. With `percentage` the parent needs a fixed height.

### React to a change

- `onChange` = the action to run after the user changes the value.

## Rules

- The widget needs a context object. `valueAttribute` must be Integer, Long or Decimal. When the attribute is read-only, the slider is disabled.
- In Studio Pro, step size, tooltip and track properties (`stepSizeType`, `stepValue`, `stepAttribute`, `expressionStepSize`, `showTooltip`, `tooltipType`, `tooltip`, `tooltipAlwaysVisible`, `noOfMarkers`, `decimalPlaces`, `orientation`, `heightUnit`, `height`) always show. `advanced` exists only in Studio (web), where it shows or hides them. It has no effect at runtime; leave it at its default.
- Set only the value property that matches each type: `static` uses `staticMinimumValue`, `staticMaximumValue`, `stepValue`; `dynamic` uses `minAttribute`, `maxAttribute`, `stepAttribute`; `expression` uses `expressionMinimumValue`, `expressionMaximumValue`, `expressionStepSize`.
- With `dynamic` or `expression`, the attribute or expression is required. Expressions return a number: Decimal or Integer.
- With both limits `static`, `staticMaximumValue` must be greater than `staticMinimumValue`.
- `stepValue` must be greater than 0. Pick a step that divides max minus min evenly.
- `decimalPlaces` cannot be negative.
- `tooltipType` and `tooltip` apply only when `showTooltip` = `true`. `tooltipAlwaysVisible` = `true` shows the tooltip even when `showTooltip` = `false`. `tooltip` applies only when `tooltipType` = `customText`, and then it cannot be empty.
- `heightUnit` and `height` apply only when `orientation` = `vertical`.
