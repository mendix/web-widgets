---
name: signature
description: How to configure the Signature widget (com.mendix.widget.web.signature.Signature). Use when adding or changing a signature pad, signature field, sign here box, or a canvas where the user draws a signature with mouse, pen or finger.
---

# Signature

A canvas where the end user draws a signature. When a stroke ends, the signature is set as a PNG on the image in the browser. It is uploaded only when an action runs on the page, for example a save button or `onSignEndAction`.

## When to use

- Use Signature when the user must sign a form, delivery, approval or contract on screen.
- Prefer Image to show a signature that is already stored.
- Do not use Signature to upload an image file. Use File uploader for that.

## Recipes

### Capture a signature in a form

- The page needs a data view on an entity that specializes System.Image, or that has one. Add the entity if it is missing, and tell the user.
- `imageSource` = that image. It is required.
- Add a save button, or set `onSignEndAction`, so the signature is uploaded.
- Optional: `fileName` = a text template for the file name, without extension.

### Clear button and "is signed" check

- `hasSignatureAttribute` = a Boolean attribute. The widget sets it to true after signing.
- To clear the canvas, set that attribute to false, for example from a button that calls a nanoflow. This clears the canvas but not the stored image.

### React when the user signs

- `onSignEndAction` = the action. It runs after each stroke and receives the image as a data URI in the String action variable `signatureImage` (Signature Image Uri).

### Pen and grid

- `penType` = `fountain` (default), `ballpoint` or `marker`.
- `penColor` = a CSS color, for example #00008B or blue.
- `showGrid` = `true` shows guide lines; set `gridBorderColor`, `gridCellWidth`, `gridCellHeight`, `gridBorderWidth` to change them.

## Rules

- Storing the signature commits the object if it is new. A later rollback or cancel does not undo the signature or restore an earlier one.
- The widget does not show a stored signature for editing. On a page where the image already has a signature, the canvas starts empty and a new signature overwrites the old one.
- Read-only (Editability or a read-only image) disables drawing and hides the grid.
- The grid properties have an effect only when `showGrid` = `true`. Studio Pro shows them either way.
- `height` applies only when `heightUnit` is not `auto`. With `heightUnit` = `auto`, use `minHeightUnit` + `minHeight`, `maxHeightUnit` + `maxHeight` and `overflowY` instead.
- `minHeight` applies only when `minHeightUnit` is not `none`. `maxHeight` and `overflowY` apply only when `maxHeightUnit` is not `none`.
- `ariaRequired` is a Boolean expression: write `true`, not `'true'`.
