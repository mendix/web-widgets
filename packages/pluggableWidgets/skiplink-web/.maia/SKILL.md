---
name: skiplink
description: How to configure the SkipLink widget (com.mendix.widget.web.skiplink.SkipLink). Use when adding a skip link, "skip to main content" link, or skip navigation for keyboard and screen reader users.
---

# SkipLink

A link for keyboard users that moves focus past the navigation to the main content. It is hidden until it receives focus, and the widget inserts it as the first element of the page, wherever it is placed.

## When to use

- Use SkipLink when the user asks for a skip link or keyboard access to the main content, usually once per layout.
- Do not use SkipLink for in-page navigation between sections. Use a native link or button for that.

## Recipes

### Skip to the main element

- Place the widget once in the layout (or page).
- Keep `linkText` at its default or set a translated text.
- Leave `mainContentId` empty. The link focuses the first HTML main element on the page.

### Skip to a specific element

- `mainContentId` = the HTML id of the element to focus, without `#`.

## Rules

- `linkText` must not be empty. The widget shows an error otherwise.
- When `mainContentId` is set and no element with that id exists, the link does nothing. It does not fall back to the main element.
- When `mainContentId` is empty and the page has no main element, the link does nothing.
- Place one SkipLink per page. Each instance inserts its own link at the top of the page.
