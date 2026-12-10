---
name: file-uploader
description: How to configure the File uploader widget (com.mendix.widget.web.fileuploader.FileUploader) from the File Uploader module. Use when adding or changing a file upload, image upload, attachments, drag and drop upload, dropzone, or a list of uploaded files or images on a page.
---

# File uploader

Drop zone and file list that uploads files or images and links them to the context object. It also lists files already associated with the object, with download and remove buttons. The widget ships in the File Uploader module (Marketplace https://marketplace.mendix.com/link/component/235351), which provides the entities and nanoflows it uses.

## When to use

- Use File uploader when users upload one or more files or images that belong to an object: attachments of a request, photos of an item.
- Use it with `readOnlyMode` = `true` to only show and download the files of an object.
- Place it in a data view, or on a page with a page parameter. It needs a context object.

## Choosing the upload mode

Decide `uploadMode` first. It decides which data source, create action and upload actions apply.

| The user wants...                        | `uploadMode` | Then set                                                             |
| ---------------------------------------- | ------------ | -------------------------------------------------------------------- |
| Any files: documents, PDFs, spreadsheets | `files`      | `associatedFiles`, `createFileAction`, optional `allowedFileFormats` |
| Only images, with thumbnail previews     | `images`     | `associatedImages`, `createImageAction`                              |

## Domain model

The widget does not create objects itself. `createFileAction` (or `createImageAction`) is a nanoflow that creates a file object, associates it to the context object and commits it. The widget then waits for the new object to appear in `associatedFiles` (or `associatedImages`) and uploads the content into it.

- Simple setup: make the context entity a specialization of FileUploader.FileUploadContext. Then use `associatedFiles` over FileUploader.UploadedFile and `createFileAction` = nanoflow FileUploader.ACT_CreateUploadedFileDocument, or the image counterparts FileUploader.UploadedImage and FileUploader.ACT_CreateUploadedImageDocument. Studio Pro fills these in as defaults only when it adds the widget itself. When you write the widget, set the data source, the create action and the failure action explicitly: an omitted action is stored as no action.
- Advanced setup, when the context entity can't change: create an entity that specializes System.FileDocument (`files`) or System.Image (`images`), with a many-to-one association to the context entity. Copy the module's create nanoflow, change it to create that entity and set the association, and use the copy as the create action. Set the data source to that association.

## Recipes

### Upload attachments to an object

- `uploadMode` = `files`
- `associatedFiles` = the association from the file entity to the context entity
- `createFileAction` = the create nanoflow
- Optional: `maxFileSize`, `maxFilesPerUpload`

### Upload photos with previews

- `uploadMode` = `images`
- `associatedImages` = the association from the image entity to the context entity
- `createImageAction` = the create nanoflow

### Accept only PDF and Word files

- `uploadMode` = `files`
- Add one `allowedFileFormats` item per type, each with `configMode` = `simple`: `predefinedType` = `pdfFile`, and `predefinedType` = `msWordFile`.
- Other predefined types: `msExcelFile`, `msPowerPointFile`, `plainTextFile`, `csvFile`, `zipArchiveFile`, `anyTextFile`, `anyImageFile`, `anyAudioFile`, `anyVideoFile`.

### Accept a custom file type

- One `allowedFileFormats` item with `configMode` = `advanced`
- `mimeType` = for example application/json. One type/subtype value, or empty.
- `extensions` = for example .json,.geojson. Comma separated, each starting with a dot.
- `typeFormatDescription` = the name users see, for example 'JSON file'.

### Show files without uploading

- `readOnlyMode` = `true`
- `associatedFiles` (or `associatedImages`) = the association

### Run logic after each upload

- `onUploadSuccessFile` (`files`) or `onUploadSuccessImage` (`images`) = the action. It runs once per uploaded file, with that file object.

### Replace the download and remove buttons

- `enableCustomButtons` = `true`
- Add `customButtons` items: `buttonCaption`, `buttonIcon`, and `buttonActionFile` (`files`) or `buttonActionImage` (`images`). The action gets the file object.
- `buttonIsDefault` = `true` on one button to run it when the user clicks the file entry.
- `buttonIsVisible` = a Boolean expression, for example `true`. It runs on the context object, not on the file: `$currentObject` is the context object, and an attribute of the file entity gives a consistency error.

## Rules

- `uploadMode` = `files`: set `associatedFiles`, `createFileAction`, `onUploadSuccessFile`, `onUploadFailureFile`, `buttonActionFile`. `uploadMode` = `images`: set the Image counterparts. The others are hidden and ignored.
- `allowedFileFormats` applies only to `uploadMode` = `files`. `images` always accepts image files only. An empty list accepts every file type.
- In `allowedFileFormats`, `configMode` = `simple` uses only `predefinedType`. `configMode` = `advanced` uses only `mimeType`, `extensions` and `typeFormatDescription`.
- `mimeType` must be type/subtype, such as image/jpeg or image/*. Anything else is an error in Studio Pro.
- Every entry in `extensions` must start with a dot and contain no other dot, such as .pdf. A double extension such as .tar.gz is an error in Studio Pro; use .gz. Spaces after the commas are allowed.
- `readOnlyMode` = `true` hides the create action, `allowedFileFormats`, `maxFilesPerUpload`, `maxFilesPerBatch`, `maxFileSize` and `objectCreationTimeout`. Don't set them.
- `maxFilesPerUpload` and `maxFilesPerBatch` are Integer expressions: write a number such as 5, without quotes. Empty or 0 means unlimited. `maxFilesPerUpload` defaults to 10, so set it to 0 when the user wants no limit. It limits the total number of associated files, not one drop.
- `maxFileSize` is in MB, default 25.
- `customButtons` applies only when `enableCustomButtons` = `true`. Custom buttons replace the default download and remove buttons, so add your own if users still need them.
- At most one custom button may have `buttonIsDefault` = `true`. More is an error in Studio Pro, except with `readOnlyMode` = `true`, where it isn't checked. Keep at most one there too.
- `onUploadFailureFile` and `onUploadFailureImage` default to the module's delete nanoflows, which remove the empty object when the upload fails. Keep them unless the user replaces the cleanup.
- The default remove button fails when the app runs in strict mode, which is on by default in new apps. Tell the user when they need users to remove files in such an app.
- If the create nanoflow does not commit an object in the data source within `objectCreationTimeout` seconds (default 10), the upload fails. Check that it sets the association to the context object and commits.
- Text properties such as `dropzoneIdleMessage` are text templates. In `uploadFailureFileIsTooBigMessage` and `uploadLimitReachedMessage`, ### is replaced by the limit. In `uploadFailureInvalidFileFormatMessage`, ### is replaced by the list of allowed formats. Keep ### in custom texts. `uploadFailureTooManyFilesMessage` is never shown, so don't change it to meet a user's request.
