---
name: image-cropper
description: How to configure the Image Cropper widget (com.mendix.widget.web.imagecropper.ImageCropper). Use when adding or changing an image cropper, crop tool, profile picture or avatar editor, or a way to rotate, zoom or make an uploaded image grayscale.
---

# Image Cropper

Lets the end user crop, zoom, rotate and turn grayscale an image in the browser. The result is saved back to the same image, automatically, with no save button.

## When to use

- Use Image Cropper when the user must crop or straighten an image that is already stored on an object, for example a profile picture.
- Prefer Image to only show an image.
- Prefer File uploader to upload the image. Image Cropper edits an existing image and does not upload one itself.

## Recipes

### Crop an image in a form

- Place the widget inside a data view whose object is, or has, an image (an entity that specializes System.Image).
- `image` = that image. It is both the source and the destination.
- Optional: `onCropAction` = an action that runs after each saved crop, for example to commit the object.

### Round profile picture

- `cropShape` = `circle`, `aspectRatio` = `square`
- `outputFormat` = `png` keeps the corners outside the circle transparent.

### Fixed ratio, for example a 16:9 banner

- `aspectRatio` = `landscape16x9`. Other presets: `square`, `landscape4x3`, `portrait3x4`.
- For any other ratio: `aspectRatio` = `custom`, `customAspectWidth` = 3, `customAspectHeight` = 2. Both are Integer expressions, so a literal is written without quotes, or bound to an Integer attribute.

### Smaller files

- `outputFormat` = `jpeg`, `outputQuality` = a decimal from 0.0 to 1.0 (default 0.92).
- `outputSize` = `viewport` saves at the canvas size (`boundaryWidth` x `boundaryHeight`) instead of the source resolution.

### Simple cropper without extra tools

- `enableRotation` = `false`, `showResetButton` = `false`, `zoomEnabled` = `false`.

## Rules

- The widget needs a context object. `image` is required and must be editable; a read-only image is shown but changes are not saved.
- The crop overwrites the image. There is no separate output attribute. Reset restores the image as it was when the widget loaded.
- `customAspectWidth` and `customAspectHeight` apply only when `aspectRatio` = `custom`. If either is 0 or less, the crop becomes free-form.
- `initialCropSize` must be from 1 to 100 (percent of the largest box that fits; default 80).
- `showZoomSlider`, `wheelZoomMode`, `minZoom` and `maxZoom` apply only when `zoomEnabled` = `true`. `maxZoom` must be greater than `minZoom`.
- `wheelZoomMode` = `onWithCtrl` (default) keeps page scrolling working. `on` zooms on every wheel move.
- `outputQuality` applies only when `outputFormat` = `jpeg`. JPEG fills transparent areas with white.
- `boundaryWidth` and `boundaryHeight` limit the on-screen size in pixels. With `outputSize` = `original` (default) they do not change the saved image.
- `onCropAction` runs after a crop is saved, not after a rotation or a reset.
- Caption and label properties apply only when their control is shown: rotate labels with `enableRotation`, grayscale texts with `enableGrayscale`, reset texts with `showResetButton`, zoom texts with `showZoomSlider`.
