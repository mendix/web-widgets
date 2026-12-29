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

### Store images as image objects, not base64

By default an inserted image is embedded in the HTML as base64, which makes the attribute large. With `imageSource` set, the image dialog gets a Media Library tab, and the HTML stores the image's URL instead.

- With File Uploader (recommended): the context entity specializes FileUploader.FileUploadContext. `imageSource` = the association UploadedImage_FileUploadContext to FileUploader.UploadedImage. In `imageSourceContent`, place a File uploader with Upload mode Images, Enable custom buttons Yes, and one custom button with Default file action Yes that calls the selection nanoflow.
- With another widget: the context entity has an association to System.Image (or a specialization). `imageSource` = that association. In `imageSourceContent`, place any widget that shows those images and can call a nanoflow on one, for example a Gallery with an image and an on click action. It doesn't have to upload.
- Selection nanoflow: its parameter is the image object. It calls the JavaScript action GetGuid from Nanoflow Commons, then a JavaScript action with one String parameter, "fileGuid", that tells Rich Text which image was picked:

```javascript
export async function selectImage(fileGuid) {
    // BEGIN USER CODE
    const img = { id: fileGuid, url: mx.data.getDocumentUrl(fileGuid, Date.now(), false) };
    window.getSelection().anchorNode.dispatchEvent(new CustomEvent("imageSelected", { bubbles: true, detail: img }));
    // END USER CODE
}
```

- Tell the user this setup adds a JavaScript action and needs the Nanoflow Commons module. The picked image fills the dialog; the end user then clicks Insert.
- `enableDefaultUpload` = `true` (default) keeps the Upload tab, and dropped or pasted images are inserted as base64. Set it to `false` so no image is embedded as base64: the Upload tab is hidden, and dropped or pasted images open the dialog on the Media Library tab and go to the uploader in `imageSourceContent`.

### Use the editor inside a Gallery or Data Grid 2

- `keepNavigationKeys` = `true`. Otherwise the arrow, Home, End, Page Up and Page Down keys move between the items or cells instead of moving the cursor in the editor.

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
- `imageSourceContent` and `enableDefaultUpload` apply only when `imageSource` is set. Without a selection nanoflow that dispatches the "imageSelected" event, the Media Library tab can't insert an image.
- `customFonts` adds fonts to the font list. Each item has `fontName` (shown in the list) and `fontStyle` (the CSS font-family, which the app theme must already define).
- `styleDataFormat` = `class` stores formatting as class names instead of inline styles. Use it only when the app runs under a strict Content Security Policy.
