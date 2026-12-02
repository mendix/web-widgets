---
name: markdown-viewer
description: How to configure the Markdown viewer widget (com.mendix.widget.web.markdown.Markdown). Use when adding or changing a read-only display of markdown text, formatted notes, articles, README-style content or math formulas stored in a String attribute.
---

# Markdown viewer

Shows the markdown text of a String attribute as formatted, read-only HTML: headings, lists, links, images, tables, code blocks, subscript, superscript, and KaTeX math.

## When to use

- Use Markdown viewer when a String attribute holds markdown and the user wants to see it formatted.
- Prefer Rich text when the user must edit formatted text, or when the attribute holds HTML instead of markdown.
- Prefer the native Text or Text box widget for plain text without formatting.
- Do not use Markdown viewer to edit text. It is read-only and has no input.

## Recipes

### Show markdown from an attribute

- Place the widget in a data view, list view or other container that provides an object.
- `stringAttribute` = the String attribute that holds the markdown. Prefer an unlimited String, so long content is not cut off.
- Optional: `Label` for a caption, `Visibility` for conditional visibility.

### Show math formulas

- Same setup. Write inline math as `$E = mc^2$` and block math between `$$` lines, or in a fenced code block with the language math.

## Rules

- The widget needs a context object. `stringAttribute` must be a String attribute of that object.
- The markdown is rendered without raw HTML: HTML tags in the text are not rendered as HTML.
- Code blocks have no syntax highlighting.
