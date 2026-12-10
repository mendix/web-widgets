---
name: html-element
description: How to configure the HTML Element widget (com.mendix.widget.web.htmlelement.HTMLElement). Use when adding or changing a custom HTML tag, raw or embedded HTML, a semantic element (heading, list, link, image) with custom attributes, an element repeated for a list of objects, or browser events on an element.
---

# HTML Element

Renders one HTML element of a chosen tag, with custom attributes and browser events. The element holds other widgets or a piece of HTML, and can repeat once per object of a data source.

## When to use

- Use HTML Element when the page needs a specific HTML tag (`h2`, `ul`, `li`, `a`, `img`, a custom tag) or HTML attributes the native widgets don't offer, such as "aria-label", "data-*" or "href".
- Use HTML Element to wrap other widgets in a semantic element, or to repeat an element (for example `li`) for each object in a list.
- Use HTML Element to show HTML built from a text template, for example an embedded video.
- Prefer the native Container, Text, Image or Action button when they do the job without custom tags or attributes.
- Prefer Rich text to edit HTML, and Markdown viewer to show markdown.
- Do not use HTML Element to run JavaScript. Scripts in HTML content are removed. Never set the tag to "script", in any letter case.

## Choosing the content

Decide `tagUseRepeat` and `tagContentMode` first. They decide which content property applies.

| The user wants...                        | `tagUseRepeat` | `tagContentMode` | Then set                                                             |
| ---------------------------------------- | -------------- | ---------------- | -------------------------------------------------------------------- |
| One element that wraps widgets           | `false`        | `container`      | widgets in `tagContentContainer`                                     |
| One element with HTML inside             | `false`        | `innerHTML`      | `tagContentHTML`                                                     |
| One element per object, wrapping widgets | `true`         | `container`      | `tagContentRepeatDataSource`, widgets in `tagContentRepeatContainer` |
| One element per object, with HTML inside | `true`         | `innerHTML`      | `tagContentRepeatDataSource`, `tagContentRepeatHTML`                 |

## Recipes

### Heading or other semantic wrapper

- `tagName` = `h2` (or `p`, `span`, `ul`, ...)
- `tagContentMode` = `container`, place a Text widget or other widgets in `tagContentContainer`.

### List of objects as a bulleted list

- Outer HTML Element: `tagName` = `ul`, `tagContentMode` = `container`.
- Inside it, a second HTML Element: `tagName` = `li`, `tagUseRepeat` = `true`, `tagContentRepeatDataSource` = the objects.
- Show each object with widgets in `tagContentRepeatContainer`, or with `tagContentMode` = `innerHTML` and `tagContentRepeatHTML`.

### Link or image with attributes

- `tagName` = `a` or `img`
- `attributes`: one item per attribute, with `attributeName` (for example "href", "src", "alt") and a value.
- `attributeValueType` = `expression`: write `attributeValueExpression`, which returns a String. Quote literals: `'https://example.com'`.
- `attributeValueType` = `template`: write `attributeValueTemplate` as plain text with `{1}` parameters.

### Run an action on a browser event

- `events`: one item with `eventName` = `onClick` (or another event) and `eventAction` = the action.
- `eventStopPropagation` and `eventPreventDefault` are `true` by default.

### Custom tag

- `tagName` = `__customTag__`, `tagNameCustom` = the tag name, for example "section" or "my-element".

## Rules

- `tagNameCustom` applies only when `tagName` = `__customTag__`. It must start with a letter and contain only letters, digits, "-", "_" and ".". Never use "script" in any letter case: Studio Pro rejects only the lower-case name.
- `tagContentRepeatDataSource`, `tagContentRepeatHTML`, `tagContentRepeatContainer`, `attributeValueExpressionRepeat`, `attributeValueTemplateRepeat` and `eventActionRepeat` apply only when `tagUseRepeat` = `true`. They are evaluated per object of the data source. Without repeat, use `tagContentHTML`, `tagContentContainer`, `attributeValueExpression`, `attributeValueTemplate` and `eventAction`.
- Void tags (`img`, and custom "br", "hr", "input", "textarea" and similar) have no content: `tagContentMode` and all content properties do not apply.
- Each `attributeName` must be unique in `attributes`, and each `eventName` must be unique in `events`. Studio Pro does not report a duplicate `eventName`, so check it yourself.
- An attribute without a value gives a warning. Set the value property that matches `attributeValueType` and `tagUseRepeat`.
- An attribute named "class" or "style" is merged with the widget's Class and Style. Add event handlers in `events`, not as attributes.
- HTML in `tagContentHTML` and `tagContentRepeatHTML` must be valid HTML. It is sanitized with DOMPurify before it is shown.
- `sanitizationConfigFull` is optional DOMPurify configuration in JSON, for example `{"FORBID_TAGS": ["style"]}`. Invalid JSON is an error. Leave it empty unless the user asks.
