---
name: range-slider
description: How to configure the Range Slider widget (com.mendix.widget.custom.RangeSlider.RangeSlider). Use when adding or changing a range slider, dual slider, two-handle slider, or a from/to, min/max or price range input on two number attributes.
---

# Range Slider

Lets the user set a range with two handles on one track: a lower and an upper value, between a minimum and a maximum. Minimum, maximum and step size can each be a fixed number, an attribute, or an expression.

## When to use

- Use Range Slider when the user sets a lower and an upper number within known limits, for example a price range or an age range.
- Prefer Slider when the user sets only one number.
- Prefer two text boxes when the user must type exact values, or when there are no clear limits.

## Recipes

### Range between fixed limits

- `lowerBoundAttribute` = an Integer, Long or Decimal attribute of the context object
- `upperBoundAttribute` = a second numeric attribute of the same object
- `minValueType` = `static`, `staticMinimumValue` = the lower limit (default 0)
- `maxValueType` = `static`, `staticMaximumValue` = the upper limit (default 100)

### Limits from attributes or expressions

- `minValueType` = `dynamic`, `minAttribute` = a numeric attribute of the context object
- Or `minValueType` = `expression`, `expressionMinimumValue` = an expression that returns a Decimal
- Same for the maximum: `maxValueType`, with `maxAttribute` or `expressionMaximumValue`.

### Step size, markers and tooltips

- `stepSizeType` = `static`, `stepValue` = the step (default 1). Or `dynamic` with `stepAttribute`, or `expression` with `expressionStepSize`.
- `noOfMarkers` = number of intervals between labelled ticks (0 hides them). `noOfMarkers` = 5 gives 6 labels, at the minimum, the maximum and 4 points between.
- `decimalPlaces` = decimals in the marker labels and in tooltips that show the value. It doesn't apply to custom text tooltips.
- Custom tooltip text: `showTooltip` = `true`, `tooltipTypeLower` = `customText` with `tooltipLower`, and `tooltipTypeUpper` = `customText` with `tooltipUpper`. Each is a text template.
- `tooltipAlwaysVisible` = `true` to keep the tooltips shown.

### Vertical slider

- `orientation` = `vertical`
- `heightUnit` = `pixels`, `height` = for example `200`. With `percentage` the parent needs a fixed height.

### React to a change

- `onChange` = the action to run after the user changes either value.

## Rules

- The widget needs a context object. `lowerBoundAttribute` and `upperBoundAttribute` are both required and must be Integer, Long or Decimal.
- In Studio Pro, step size, tooltip and track properties (`stepSizeType`, `stepValue`, `stepAttribute`, `expressionStepSize`, `showTooltip`, `tooltipTypeLower`, `tooltipLower`, `tooltipTypeUpper`, `tooltipUpper`, `tooltipAlwaysVisible`, `noOfMarkers`, `decimalPlaces`, `orientation`, `heightUnit`, `height`) always show. `advanced` exists only in Studio (web), where it shows or hides them. It has no effect at runtime; leave it at its default.
- Set only the value property that matches each type: `static` uses `staticMinimumValue`, `staticMaximumValue`, `stepValue`; `dynamic` uses `minAttribute`, `maxAttribute`, `stepAttribute`; `expression` uses `expressionMinimumValue`, `expressionMaximumValue`, `expressionStepSize`. Expressions return a number: Decimal or Integer.
- The step size must be greater than 0. Studio Pro doesn't check this, and a step of 0 acts as 1. Pick a step that divides max minus min evenly.
- Tooltip types and texts apply only when `showTooltip` = `true`. `tooltipAlwaysVisible` = `true` shows the tooltips even when `showTooltip` = `false`, so set both to `false` when the user wants no tooltips. `tooltipLower` applies only when `tooltipTypeLower` = `customText`; `tooltipUpper` only when `tooltipTypeUpper` = `customText`.
- `heightUnit` and `height` apply only when `orientation` = `vertical`.
