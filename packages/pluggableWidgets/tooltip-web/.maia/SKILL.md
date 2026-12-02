---
name: tooltip
description: How to configure the Tooltip widget (com.mendix.widget.web.tooltip.Tooltip). Use when adding or changing a tooltip, hint, help text, info icon, popover or explanation shown when the user hovers over, focuses or clicks a widget.
---

# Tooltip

Shows a floating message next to the widgets placed in its trigger. The message is a text template or custom widgets, and opens on hover and focus, hover only, or click.

## When to use

- Use Tooltip to explain a button, icon, field or value without taking space on the page.
- Use Tooltip with custom content for a small card with an image, formatted text or attribute values.
- Prefer Pop-up menu when the floating element holds actions the user picks from.
- Do not put essential information only in a tooltip. Show it on the page instead.

## Recipes

### Text tooltip on a button or icon

- Place the button, link or icon button in `trigger`.
- `renderMethod` = `text` (default)
- `textMessage` = the text, for example `Saves the order and sends it to the customer`. It is a text template: write plain text and use parameters for attribute values. No quotes are needed.
- Keep `openOn` = `hoverFocus` (default), so keyboard users see it too.

### Rich tooltip with widgets

- `renderMethod` = `custom`
- Place the widgets to show in `htmlMessage`.

### Open on click (info icon)

- `openOn` = `click`
- The trigger widget's own action still runs on click.

### Position

- `tooltipPosition` = `top` (default), `bottom`, `left` or `right`
- `arrowPosition` = `none` (center, default), `start` or `end`

## Rules

- With `renderMethod` = `text`, `textMessage` is required. `htmlMessage` is ignored.
- With `renderMethod` = `custom`, place at least one widget in `htmlMessage`. `textMessage` is ignored.
- Place at least one focusable widget (button, link, input) in `trigger`. Without one, keyboard and screen reader users cannot reach the tooltip.
- `openOn` = `hoverFocus` opens on hover and on keyboard focus. `hover` opens on mouse hover only, not on focus. `click` opens on click, Enter or Space; focus alone does not open it.
- On mobile devices, `hover` and `hoverFocus` open on touch.
- A tooltip with empty content (only spaces, or all custom widgets hidden) does not open.
- Data sources inside `htmlMessage` load with the page, even if the tooltip never opens. Avoid heavy data sources there.
- To show the widget inline next to text, set the design property **Show inline** to **Yes**.
