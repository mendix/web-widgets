---
name: badge-button
description: How to configure the Badge button widget (com.mendix.widget.custom.badgebutton.BadgeButton). Use when adding or changing a button with a counter, count badge, notification count or number bubble on it.
---

# Badge button

A button with a caption and a small badge next to it, for example "Inbox" with an unread count. Clicking it runs an action.

## When to use

- Use Badge button when a clickable button shows a count or short status, for example open tasks or unread messages.
- Prefer the native Action button when the button needs no badge, an icon, or a confirmation setting.
- Prefer Badge when the badge or label is shown on its own, not on a button.

## Recipes

### Button with a count

- `label` = the button text, for example "Inbox"
- `value` = a text template with a parameter, for example `{1}` bound to an Integer attribute that holds the count
- `onClickEvent` = the action, for example show a page or call a microflow or nanoflow

### Change the color or size

- Use the design properties on the Appearance tab: Style (Brand Primary, Secondary, Success, Warning, Danger), Size (Small, Large), Full width, Border.
- Without a Style the button uses Brand Primary.

## Rules

- `label` and `value` are text templates, not expressions. Write plain text, and use `{1}`, `{2}` parameters for attribute or expression values. Do not wrap text in quotes.
- A parameter in `label` or `value` needs a context object (a data view, list view or other container) that provides the attribute.
- `onClickEvent` is optional. Without it the button does nothing when clicked.
- The standard Tab index property has no effect. Don't set it.
