---
name: rich-text
description: How to configure the Rich Text widget (com.mendix.widget.custom.richtext.RichText). Use when adding or changing a rich text editor, WYSIWYG editor, HTML editor, formatted text input, or a read-only view of HTML stored in a String attribute.
---

# Rich Text

WYSIWYG editor that stores the formatted text as HTML in a String attribute. The toolbar is a preset or a custom set of buttons. Read-only, it shows the HTML as formatted text.

## When to use

- Use Rich Text when the user enters or edits formatted text: bold, lists, links, images, tables.
- Use Rich Text with `readOnlyStyle` = `readPanel` to show HTML stored in an attribute without an editor.
- Prefer the native Text area for plain multi-line text without formatting.
- Prefer Markdown viewer when the attribute holds markdown, not HTML.
- Prefer HTML Element to show HTML that is built at design time from a text template, not stored in an attribute.

## Choosing the toolbar

Decide `preset` first.

| The user wants...                           | `preset`   | Then set                                                      |
| ------------------------------------------- | ---------- | ------------------------------------------------------------- |
| A small toolbar for basic formatting        | `basic`    | nothing (default)                                             |
| Alignment, fonts, colors, code, tables, too | `standard` | nothing                                                       |
| Every button, including headings and help   | `full`     | nothing                                                       |
| Only some groups of buttons                 | `custom`   | `toolbarConfig` = `basic`, then the group switches to `false` |
| Exactly these buttons, in this order        | `custom`   | `toolbarConfig` = `advanced`, then `advancedConfig`           |
| No toolbar at all                           | any        | `toolbarLocation` = `hide`                                    |

## Recipes

### Edit formatted text

- Place the widget in a data view or other container that provides an object.
- `stringAttribute` = an unlimited String attribute. HTML grows fast; with a limited length, saving longer content fails with an error.
- Optional: `preset`, `toolbarLocation` (`top`, `bottom`, `auto` for a sticky toolbar).

### Show stored HTML read-only

- `stringAttribute` = the attribute, and set the standard Editability to never (or conditionally).
- `readOnlyStyle` = `readPanel` shows only the HTML. `bordered` shows it with a border. `text` (default) shows the disabled editor.

### Custom toolbar groups

- `preset` = `custom`, `toolbarConfig` = `basic`
- Turn off the groups the user doesn't want: `history`, `fontStyle`, `fontScript`, `fontColor`, `list`, `indent`, `embed`, `align`, `code`, `header`, `remove`, `view`, `tableBetter`, `helpButton`. All are `true` by default.

### Exact list of buttons

- `preset` = `custom`, `toolbarConfig` = `advanced`
- `advancedConfig` = one item per button, each with `ctItemType`, for example `bold`, `italic`, `separator`, `bulletList`, `link`.

### Grow with the content

- `heightUnit` = `percentageOfWidth` (shown as "Auto" in Studio Pro). The editor grows with the content, but never below 200 pixels.
- Optional: `minHeightUnit` + `minHeight`, `maxHeightUnit` + `maxHeight`, and `OverflowY` for content taller than the maximum.

### Word or character counter

- `enableStatusBar` = `true`, `statusBarContent` = `wordCount`, `characterCount` or `characterCountHtml`.

### React to changes

- `onChange` = the action. `onChangeType` = `onLeave` (default) runs it when the editor loses focus; `onDataChange` runs it on every change.

## Rules

- The widget needs a context object. `stringAttribute` must be a String attribute of that object.
- `toolbarConfig`, `advancedConfig` and the group switches apply only when `preset` = `custom`.
- `advancedConfig` applies only when `toolbarConfig` = `advanced`. Add at least one item: an empty `advancedConfig` shows the full toolbar. The group switches apply only when `toolbarConfig` = `basic`.
- `preset` does not apply when `toolbarLocation` = `hide`.
- `helpButton` shows only when every toolbar group is shown: `preset` = `full`, or `custom` with all group switches on.
- In `advancedConfig`, `lowerAlphaList` and `formula` show no button. A button added twice shows once.
- `height` applies only when `heightUnit` is not `percentageOfWidth`. `minHeightUnit`, `minHeight`, `maxHeightUnit`, `maxHeight` and `OverflowY` apply only when `heightUnit` = `percentageOfWidth`.
- `minHeight` does not apply when `minHeightUnit` = `none`. `maxHeight` and `OverflowY` do not apply when `maxHeightUnit` = `none`.
- `onChangeType` applies only when `onChange` is set.
- `statusBarContent` applies only when `enableStatusBar` = `true`.
- By default, images are embedded in the HTML as base64. To store them as image objects instead, set `imageSource` to the selectable images and place an image selection widget in `imageSourceContent`. This needs a nanoflow that passes the selected image back; see the widget docs ("Image From Entity"). `enableDefaultUpload` applies only when `imageSource` is set.
- `customFonts` adds fonts to the font list. Each item has `fontName` (shown in the list) and `fontStyle` (the CSS font-family, which the app theme must already define).
- `styleDataFormat` = `class` stores formatting as class names instead of inline styles. Use it only when the app runs under a strict Content Security Policy.
