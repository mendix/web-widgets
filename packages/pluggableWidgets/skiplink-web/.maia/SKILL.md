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

### Skip to the main content

- Place the widget once in the layout (or page).
- Keep `linkText` at its default, or set another text.
- Give the main content an HTML id, for example by wrapping it in an HTML Element widget with an "id" attribute, such as main-content.
- `mainContentId` = that id, without `#`.
- Leaving `mainContentId` empty works only when the page has an HTML main element. Atlas layouts have none, so the link then does nothing. An HTML Element widget with the custom tag "main" around the content also works.

## Rules

- `linkText` must not be empty. The widget shows an error otherwise.
- `linkText` is a plain string, not a translatable text. It shows the same text in every language.
- When `mainContentId` is set and no element with that id exists, the link does nothing. It does not fall back to the main element.
- When `mainContentId` is empty and the page has no main element, the link does nothing.
- Place one SkipLink per page. Each instance inserts its own link at the top of the page.
