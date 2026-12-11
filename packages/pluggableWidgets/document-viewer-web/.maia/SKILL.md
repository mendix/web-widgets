---
name: document-viewer
description: How to configure the Document Viewer widget (com.mendix.widget.web.documentviewer.DocumentViewer). Use when adding or changing a document viewer, PDF viewer, file preview, or an inline preview of a Word, Excel, text or image file.
---

# Document Viewer

Shows a file stored in a System.FileDocument object inline on the page, with a toolbar for download and zoom. Supports PDF (with paging and search), .docx, .xlsx (first sheet only), plain text, CSV, JSON, and images.

## When to use

- Use Document Viewer to preview an uploaded or generated document (invoice PDF, contract, attachment) without leaving the page.
- Prefer the Image widget to show an image as part of the layout rather than as a document preview.
- Prefer the native File manager or the File Uploader widget when the user must upload or replace the file.
- Do not use Document Viewer for .doc or .xls files. They are not supported; offer a download instead.

## Recipes

### Preview the file of the current object

- Place the widget in a data view (or list view, gallery) whose entity is, or specializes, System.FileDocument.
- `file` = the file of that object.
- Keep the defaults for dimensions: `widthUnit` = `contentFit`, `heightUnit` = `percentageOfWidth`.

### Fixed-height viewer that scrolls

- `heightUnit` = `pixels`, `height` = for example `600`.

### Auto height with a cap

- `heightUnit` = `percentageOfWidth` (default)
- `minHeightUnit` = `pixels`, `minHeight` = the minimum
- `maxHeightUnit` = `pixels`, `maxHeight` = the maximum, `overflowY` = `auto`

### Full-width viewer

- `widthUnit` = `percentage`, `width` = `100`

### CSP-friendly PDF worker

- Put a copy of the PDF.js worker in the app module's Styling `web/js/` folder, then set `pdfjsWorkerUrl` = `./js/pdf.worker.mjs`.
- The worker must be the same pdfjs-dist version the widget uses: `pdf.worker.min.mjs` from the unpkg URL the widget loads when `pdfjsWorkerUrl` is empty, renamed to `pdf.worker.mjs`.
- Don't point the user to the `deployment/web/widgets/` folder for it. With the React client, as on Mendix 11.17, the file is not there.
- Use the same `pdfjsWorkerUrl` for every Document Viewer in the app. The worker URL is shared, so viewers with different values on one page break each other.
- Leave `pdfjsWorkerUrl` empty to load the worker from the unpkg CDN.

## Rules

- `file` is required and needs a context object with a file. Without a data view there is nothing to show.
- The file type is detected from the server content type, and the file name extension when several types match. Keep the extension in the file name (`.pdf`, `.docx`, `.xlsx`).
- The file's DeleteAfterDownload attribute must be false, or the document can't be loaded.
- `width` applies only when `widthUnit` is not `contentFit`.
- `height` applies only when `heightUnit` is not `percentageOfWidth`.
- `minHeightUnit`, `maxHeightUnit` and `overflowY` apply only when `heightUnit` = `percentageOfWidth`.
- `minHeight` applies only when `minHeightUnit` is not `none`. `maxHeight` and `overflowY` apply only when `maxHeightUnit` is not `none`.
