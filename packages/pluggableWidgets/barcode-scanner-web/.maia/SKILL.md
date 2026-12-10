---
name: barcode-scanner
description: How to configure the Barcode Scanner widget (com.mendix.widget.web.barcodescanner.BarcodeScanner). Use when adding or changing a barcode scanner, QR code scanner, QR reader, camera scan, or scanning a product code, ticket or label into a String attribute.
---

# Barcode Scanner

Shows the device camera and reads a barcode or QR code. The scanned text is stored in a String attribute of the context object, and an optional action runs after detection.

## When to use

- Use Barcode Scanner when the user scans a QR code or barcode with the camera in a web or PWA app.
- Prefer Barcode Generator to show a barcode or QR code, not read one.
- Prefer a text box when the user types the code, or uses a hardware scanner that acts as a keyboard.

## Recipes

### Scan any code into an attribute

- Place the widget in a data view on an entity with a String attribute.
- `datasource` = that String attribute. Use length Unlimited, or long enough for the codes.
- Keep `useAllFormats` = `true`.
- Optional: `onDetect` = a microflow or nanoflow that uses the stored value, for example to look up a product.

### Scan only QR codes

- `useAllFormats` = `false`
- `barcodeFormats` = one item with `barcodeFormat` = `QR_CODE`
- Codes of other formats are ignored.

### Scan product barcodes

- `useAllFormats` = `false`
- `barcodeFormats` = items with `barcodeFormat` = `EAN_13`, `EAN_8`, `UPC_A`, `UPC_E`

### Full camera view without a target square

- `showMask` = `false` hides the target square. With `detectionLogic` = `native` (default), the whole frame is scanned with or without the mask.

### Fixed size

- `widthUnit` = `pixels`, `width` = the width
- `heightUnit` = `pixels`, `height` = the height
- Default size is `width` = `100` percent of the parent, `height` = `75` percent of the width.

## Rules

- The widget needs a context object. `datasource` is required and must be a String attribute.
- `barcodeFormats` applies only when `useAllFormats` = `false`.
- The widget scans one code, stores it and runs `onDetect`. To scan again, the widget must be shown again, for example by opening the page again. With the native reader the camera stays on until the widget is removed from the page, so close the page or popup in `onDetect` when the scan is done.
- `onDetect` runs after the value is set on the attribute, so the action can read it. Commit the object in the action if the value must be saved.
- The camera only works over HTTPS and after the user grants camera permission. When permission is denied, the native reader shows no error, only an empty area. Add a text near the widget that explains camera access is needed.
- Keep `detectionLogic` = `native` (default). It falls back to ZXing when the browser has no BarcodeDetector API. Set `zxing` only if the user asks for it.
