---
name: accessibility-helper
description: How to configure the Accessibility helper widget (com.mendix.widget.web.accessibilityhelper.AccessibilityHelper). Use when adding or changing ARIA attributes, aria-label, aria-describedby, role, or other custom HTML attributes on widgets that have no setting for them.
---

# Accessibility helper

Container that sets HTML attributes (for example aria-label or role) on elements inside it. The elements are found with a CSS selector. Each attribute can have a static or dynamic value and a condition.

## When to use

- Use Accessibility helper when the user wants an ARIA or other HTML attribute on a widget that has no property for it.
- Use Accessibility helper when the attribute value or its presence depends on data, for example `aria-invalid` only when a value is wrong.
- Do not use Accessibility helper to add CSS classes or inline styles. Use the widget's own Class and Style properties for that.
- Prefer a widget's own accessibility properties (for example an aria-label or description property) when it has one.

## Recipes

### Add a static ARIA label to an input

- Place the target widget in `content`.
- `targetSelector` = a CSS selector for the element inside `content`, for example `.mx-name-textBox1 input`
- `attributesList` = one item with `attribute` = the attribute name (for example `aria-label`), `valueSourceType` = `text`, `valueText` = the label text

### Set an attribute only when a condition holds

- Same as above, with `attributeCondition` = a Boolean expression, for example `$currentObject/Name = empty or $currentObject/Name = ''`. Check for `''` too: a text box the user cleared holds an empty string, which `= empty` does not match.
- When the condition is false, the widget removes the attribute from the target.

### Compute the value from data

- `valueSourceType` = `expression`, `valueExpression` = an expression that returns a String. Write literals quoted, for example `'true'`, not `true`.

## Rules

- `targetSelector` must be a valid CSS selector. It only matches elements inside `content`, and the attributes are set on every match.
- Use the Mendix widget name in the selector as `.mx-name-<widgetName>`, then the inner HTML element if needed (input, button).
- `attribute` must not be `class`, `style`, `widgetid` or `data-mendix-id`, in any letter case. Studio Pro reports only the lower-case names: "Class" or "STYLE" pass the check and overwrite the element's own class or style.
- Set each attribute once per target. When two items set the same attribute on an element, the first item's value always wins.
- `valueText` applies only when `valueSourceType` = `text`. `valueExpression` applies only when `valueSourceType` = `expression`.
- `attributeCondition` defaults to `true`, so the attribute is always set unless you change it.
- The widget works without a context object. Expressions that use `$currentObject` need one, so place the widget inside a data view, list view or other widget that provides it.
