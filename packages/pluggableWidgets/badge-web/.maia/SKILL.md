---
name: badge
description: How to configure the Badge widget (com.mendix.widget.custom.badge.Badge). Use when adding or changing a badge, label, tag, pill, chip, status indicator or counter that shows a short text or number.
---

# Badge

Shows a short text in a colored badge (rounded pill) or label (rectangular tag). With an on-click action it becomes a keyboard-accessible button.

## When to use

- Use Badge to show a status, category, count or short value next to other content, for example in a list view or data grid row.
- Prefer Badge button when the main element is a button and the badge is a counter on it.
- Prefer a native Text widget for plain text without a colored background.

## Recipes

### Status badge from an attribute

- `type` = `badge` (default), or `label` for a rectangular tag
- `value` = a text template with the attribute as parameter, for example "{1}" with the Status attribute as parameter 1
- Place it inside a data view, list view or other data container that provides the object.
- Color: set the Style design property (Brand Primary, Secondary, Success, Warning or Danger) on the Appearance tab.

### Clickable badge

- Same as above, plus `onClick` = the microflow, nanoflow or page to open.
- The badge then gets the button role and responds to Enter and Space. Without `onClick` it is not focusable.

## Rules

- `value` is a text template, not an expression. Write fixed text as-is (New), without quotes.
- `value` may be empty. The widget then shows an empty badge.
- `TabIndex` applies only when `onClick` is set and can execute.
