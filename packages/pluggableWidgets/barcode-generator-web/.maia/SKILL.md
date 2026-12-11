---
name: barcode-generator
description: How to configure the Barcode Generator widget (com.mendix.widget.web.barcodegenerator.BarcodeGenerator). Use when adding or changing a generated barcode, QR code, Data Matrix, EAN, UPC, CODE128, GS1 label, or a scannable code that encodes a value.
---

# Barcode Generator

Renders a value as a linear barcode, a QR code or a Data Matrix code (SVG), with an optional button to download it as PNG.

## When to use

- Use Barcode Generator to show a code that others scan: a ticket QR code, product EAN, shipping label, asset tag, link to a page.
- Do not use it to read codes with the camera. Use Barcode Scanner for that.

## Choosing the format

Decide `codeFormat` first.

| The user wants...                                   | `codeFormat` | Then set                                           |
| --------------------------------------------------- | ------------ | -------------------------------------------------- |
| A general barcode for text or numbers               | `CODE128`    | `codeWidth`, `codeHeight`                          |
| A QR code (URL, ticket, any text)                   | `QRCode`     | `qrSize`, `qrLevel`, `qrTitle`                     |
| A Data Matrix, or GS1 pharma serialization code     | `DataMatrix` | `dmSize`, `dmShape`, `dmGs1Mode`                   |
| A specific linear standard (EAN-13, UPC, CODE39...) | `Custom`     | `customCodeFormat`, then `codeWidth`, `codeHeight` |

## Recipes

### QR code for a URL or ticket

- `codeFormat` = `QRCode`
- `codeValue` = String expression, for example `$currentObject/TicketCode` or `'https://example.com'`
- Optional: `qrSize` (pixels, at least 50), `qrLevel` = `M` or `H` for more error correction, `showTitle`.

### QR code with a logo

- Same as above, plus `qrOverlay` = `true`, `qrOverlaySrc` = the image.
- Keep `qrOverlayCenter` = `true` and `qrOverlayExcavate` = `true`. Use `qrLevel` = `H` so the code stays readable under the logo.

### Product barcode (EAN-13)

- `codeFormat` = `Custom`, `customCodeFormat` = `EAN13`
- `codeValue` = a String with 12 or 13 digits
- `displayValue` = `true` to print the digits below the bars.

### GS1 Data Matrix

- `codeFormat` = `DataMatrix`, `dmGs1Mode` = `true`
- `codeValue` in Application Identifier syntax, for example `'(01)09501101020917(17)261231(10)ABC123'`

### Downloadable code

- `allowDownload` = `true`
- Optional: `downloadFileName` (without extension), `downloadButtonCaption`, `buttonPosition` = `top` or `bottom`.

## Rules

- `codeValue` is a String expression. Quote literals (`'ABC-123'`); convert numbers with `toString()`. When the value is empty, `emptyMessage` is shown.
- The value must match the format, or no code renders: EAN-13 12 or 13 digits, EAN-8 7 or 8, UPC 11 or 12, ITF-14 exactly 14, MSI up to 30 digits, Pharmacode up to 7 digits, CODE128 up to 80 characters, CODE39 up to 43 (A-Z, digits, space, `- . $ / + %`), CODE93 up to 47, Codabar up to 20, QR up to 2000 characters.
- Studio Pro checks `codeValue` against the format only when it is a literal, and shows an error when it doesn't match. A value from an attribute or expression gets only a warning and is checked at runtime. Make sure the data matches the format.
- To find out why a code doesn't render, set `logLevel` = `Debug`. The reason is written to the browser console only. `Info` shows a generic alert without the reason.
- `codeWidth` (at least 1), `codeHeight` (at least 20), `codeMargin` and `displayValue` apply only to linear formats (`CODE128`, `Custom`).
- `qrSize`, `qrLevel`, `qrMargin`, `qrTitle`, `showTitle` and `qrOverlay` apply only to `QRCode`. The `qrOverlay*` settings apply only when `qrOverlay` = `true`; `qrOverlayX` and `qrOverlayY` only when `qrOverlayCenter` = `false`.
- `dmSize` (at least 32), `dmShape`, `dmMargin` (keep it at 1 or more; Studio Pro only warns below 1) and `dmGs1Mode` apply only to `DataMatrix`.
- `customCodeFormat` applies only when `codeFormat` = `Custom`.
- `enableEan128` applies only to CODE128 (`codeFormat` = `CODE128`, or `Custom` with `customCodeFormat` = `CODE128`).
- `enableMod43` applies only to `customCodeFormat` = `CODE39`.
- `addonFormat` applies only to `customCodeFormat` = `EAN13`, `EAN8` or `UPC`. `addonValue` (5 digits for `EAN5`, 2 for `EAN2`) and `addonSpacing` apply only when `addonFormat` is not `None`.
- `enableFlat` applies only to `EAN13` and `EAN8` without an addon. `lastChar` applies only to `EAN13` without an addon and with `enableFlat` = `false`.
- `downloadButtonCaption`, `downloadButtonAriaLabel`, `downloadFileName` and `buttonPosition` apply only when `allowDownload` = `true`.
