---
name: image
description: How to configure the Image widget (com.mendix.widget.web.image.Image). Use when adding or changing an image, picture, photo, logo, icon, image from a URL, a clickable or enlargeable image, or a background image with content on top.
---

# Image

Shows an image from a static file, an image entity, a URL, or an icon. It can run an action or enlarge the image in a lightbox on click, and can act as a background with widgets on top.

## When to use

- Use Image to show a logo, a photo, an uploaded image of an object, or an image from a URL.
- Use Image with `isBackgroundImage` = `true` for a banner or hero section with text or buttons on top.
- Prefer Image cropper when the user must crop or edit an uploaded image.
- Prefer File uploader when the user must upload an image.
- Prefer Video player for videos and Document viewer for PDFs and documents.

## Choosing the image type

Decide `datasource` first. Every other property depends on it.

| The user wants to show...                                         | `datasource` | Then set                                  |
| ----------------------------------------------------------------- | ------------ | ----------------------------------------- |
| A static image, or the image of an object (System.Image subclass) | `image`      | `imageObject`                             |
| An image from a web address                                       | `imageUrl`   | `imageUrl`                                |
| An icon from an icon collection, or a glyph                       | `icon`       | `imageIcon`, optional `iconSize` (pixels) |

## Recipes

### Photo of the current object

- `datasource` = `image`
- `imageObject` = the image of the context object (its entity is a specialization of System.Image)
- `defaultImageDynamic` = an image shown when the object has no image
- Optional: `displayAs` = `thumbnail` to load the thumbnail version

### Image from a URL

- `datasource` = `imageUrl`
- `imageUrl` = a text template with the address, for example https://example.com/logo.png, or `{1}` bound to a String attribute that holds the URL. Use an `https://` URL.

### Enlarge on click

- `onClickType` = `enlarge`. The image opens in a lightbox.

### Run an action on click

- `onClickType` = `action` (default), `onClick` = the action, for example open a page or call a microflow.

### Banner with content on top

- `datasource` = `image` or `imageUrl`
- `isBackgroundImage` = `true`
- Place the widgets in `children`.

### Fixed size

- `widthUnit` = `pixels` or `percentage`, then `width`.
- `heightUnit` = `pixels`, `percentage` or `viewport`, then `height`.
- With `heightUnit` = `auto` (default) the aspect ratio is kept, and `minHeightUnit` + `minHeight` and `maxHeightUnit` + `maxHeight` limit the height. The default maximum is 250 pixels; set `maxHeightUnit` = `none` to remove it.

## Rules

- `imageObject` is required for `image`, `imageUrl` for `imageUrl`, `imageIcon` for `icon`. Set only the one that matches `datasource`.
- `defaultImageDynamic` applies only when `imageObject` is a dynamic image (from an object), not a static one.
- `displayAs` applies only to `datasource` = `image`.
- With `datasource` = `icon`, `isBackgroundImage` and `responsive` do not apply. With a glyph or icon-collection icon, use `iconSize`; the width and height properties do not apply.
- `children` applies only when `isBackgroundImage` = `true`. `alternativeText` applies only when it is `false`. The Image fit and Opacity design properties also apply to a background image.
- Set `alternativeText` for every image that carries meaning, as a text template describing it.
- `onClick` applies only when `onClickType` = `action`.
- `width` applies only when `widthUnit` is not `auto`. `height` applies only when `heightUnit` is not `auto`. Minimum and maximum height apply only when `heightUnit` = `auto`.
- `responsive` = `true` (default) keeps the image within its container. It does not stop scaling up: a 64 px logo with `width` = 300 is drawn 300 px wide. To keep a small image sharp, set a `width` no larger than the image.
