import { Big } from "big.js";
import type { ActionValue, DynamicValue, ListActionValue, ObjectItem } from "mendix";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { dynamic, ListValueBuilder } from "@mendix/widget-plugin-test-utils";
import { ExistingFile, FakeServer, installMxClient, ServerMode } from "./fakeMendix";
import type {
    AllowedFileFormatsPreviewType,
    AllowedFileFormatsType,
    CustomButtonsType,
    FileUploaderContainerProps
} from "../typings/FileUploaderProps";

export type FormatPreset = "any" | "pdf" | "images" | "csvExcel" | "documents" | "custom";
export type CreateAction = "works" | "unavailable" | "never";

export const textKeys = [
    "dropzoneIdleMessage",
    "dropzoneAcceptedMessage",
    "dropzoneRejectedMessage",
    "uploadInProgressMessage",
    "uploadQueuedMessage",
    "uploadSuccessMessage",
    "uploadFailureGenericMessage",
    "uploadFailureInvalidFileFormatMessage",
    "uploadFailureFileIsTooBigMessage",
    "uploadFailureTooManyFilesMessage",
    "uploadLimitReachedMessage",
    "unavailableCreateActionMessage",
    "downloadButtonTextMessage",
    "removeButtonTextMessage",
    "retryButtonTextMessage",
    "removeSuccessMessage",
    "removeErrorMessage"
] as const;

export type TextKey = (typeof textKeys)[number];

export const englishTexts: Record<TextKey, string> = {
    dropzoneIdleMessage: "Drag and drop files here",
    dropzoneAcceptedMessage: "All files can be uploaded.",
    dropzoneRejectedMessage: "Some files may not be uploadable.",
    uploadInProgressMessage: "Uploading...",
    uploadQueuedMessage: "Waiting...",
    uploadSuccessMessage: "Uploaded successfully.",
    uploadFailureGenericMessage: "An error occurred during uploading.",
    uploadFailureInvalidFileFormatMessage: "File format is not supported, supported formats are ###.",
    uploadFailureFileIsTooBigMessage: "File size exceeds the maximum limit of ### megabytes.",
    uploadFailureTooManyFilesMessage: "Too many files added. Only ### files per upload are allowed.",
    uploadLimitReachedMessage: "Maximum file count of ### reached.",
    unavailableCreateActionMessage: "Can't upload files at this time. Please contact your system administrator.",
    downloadButtonTextMessage: "Download this file",
    removeButtonTextMessage: "Remove this file",
    retryButtonTextMessage: "Retry upload",
    removeSuccessMessage: "Removed successfully.",
    removeErrorMessage: "An error occurred while removing this file."
};

/** The Dutch captions the widget ships with. */
export const dutchTexts: Record<TextKey, string> = {
    dropzoneIdleMessage: "Sleep hier bestanden naartoe",
    dropzoneAcceptedMessage: "Alle bestanden kunnen worden geüpload.",
    dropzoneRejectedMessage: "Sommige bestanden kunnen mogelijk niet worden geüpload.",
    uploadInProgressMessage: "Uploaden...",
    uploadQueuedMessage: "Wachten...",
    uploadSuccessMessage: "Succesvol geüpload.",
    uploadFailureGenericMessage: "Er is een fout opgetreden tijdens het uploaden.",
    uploadFailureInvalidFileFormatMessage: "Bestandsformaat wordt niet ondersteund, ondersteunde formaten zijn ###.",
    uploadFailureFileIsTooBigMessage: "Bestandsgrootte overschrijdt de maximale limiet van ### megabytes.",
    uploadFailureTooManyFilesMessage: "Te veel bestanden toegevoegd. Slechts ### bestanden per upload zijn toegestaan.",
    uploadLimitReachedMessage: "Maximum aantal bestanden van ### bereikt.",
    unavailableCreateActionMessage:
        "Kan op dit moment geen bestanden uploaden. Neem contact op met uw systeembeheerder.",
    downloadButtonTextMessage: "Download dit bestand",
    removeButtonTextMessage: "Verwijder dit bestand",
    retryButtonTextMessage: "Opnieuw proberen",
    removeSuccessMessage: "Succesvol verwijderd.",
    removeErrorMessage: "Er is een fout opgetreden bij het verwijderen van dit bestand."
};

export interface UploaderOptions {
    uploadMode: "files" | "images";
    readOnlyMode: boolean;
    formats: FormatPreset;
    maxFileSize: number;
    maxFilesPerUpload: number;
    maxFilesPerBatch: number;
    objectCreationTimeout: number;
    createAction: CreateAction;
    serverMode: ServerMode;
    /** Names of files the fake server always refuses, whatever its mode. */
    failNames?: RegExp;
    existing: ExistingFile[];
    texts: Partial<Record<TextKey, string>>;
    customButtons: boolean;
    withActions: boolean;
}

export const defaultOptions: UploaderOptions = {
    uploadMode: "files",
    readOnlyMode: false,
    formats: "any",
    maxFileSize: 25,
    maxFilesPerUpload: 10,
    maxFilesPerBatch: 0,
    objectCreationTimeout: 10,
    createAction: "works",
    serverMode: "instant",
    existing: [],
    texts: {},
    customButtons: false,
    withActions: true
};

const predefined = (predefinedType: AllowedFileFormatsType["predefinedType"]): AllowedFileFormatsType => ({
    configMode: "simple",
    predefinedType,
    mimeType: "",
    extensions: "",
    typeFormatDescription: dynamic.available("")
});

const jsonFormat: AllowedFileFormatsType = {
    configMode: "advanced",
    predefinedType: "pdfFile",
    mimeType: "application/json",
    extensions: ".json,.geojson",
    typeFormatDescription: dynamic.available("JSON data")
};

export function allowedFormats(preset: FormatPreset): AllowedFileFormatsType[] {
    switch (preset) {
        case "pdf":
            return [predefined("pdfFile")];
        case "images":
            return [predefined("anyImageFile")];
        case "csvExcel":
            return [predefined("csvFile"), predefined("msExcelFile")];
        case "documents":
            return [predefined("pdfFile"), predefined("msWordFile")];
        case "custom":
            return [jsonFormat];
        default:
            return [];
    }
}

/** The formats as the editor config gets them. */
export function previewFormats(preset: FormatPreset): AllowedFileFormatsPreviewType[] {
    return allowedFormats(preset).map(format => ({
        ...format,
        typeFormatDescription: format.typeFormatDescription.value ?? ""
    }));
}

export const formatChoices: Array<[FormatPreset, string]> = [
    ["any", "No restrictions"],
    ["pdf", "PDF Document (.pdf)"],
    ["images", "Image"],
    ["csvExcel", "CSV and Microsoft Excel"],
    ["documents", "PDF and Microsoft Word"],
    ["custom", "Advanced: JSON data (.json, .geojson)"]
];

function logAction(log: (line: string) => void, label: string, nameOf: (id: string) => string): ListActionValue {
    return {
        get: (item: ObjectItem) => ({
            canExecute: true,
            isExecuting: false,
            execute: () => log(`${label}: ${nameOf(item.id)}`)
        })
    } as unknown as ListActionValue;
}

export interface UseFileUploader {
    props: FileUploaderContainerProps;
    server: FakeServer;
    log: Array<{ id: number; line: string }>;
}

/** The File uploader's props, with a fake Mendix runtime behind them. */
export function useFileUploader(options: UploaderOptions): UseFileUploader {
    // The widget asks the client for its files while it renders, so the client has to be there first.
    const [uninstall] = useState(installMxClient);
    useEffect(() => uninstall, [uninstall]);
    const [server] = useState(() => {
        const created = new FakeServer(0, options.failNames);
        created.mode = options.serverMode;
        options.existing.forEach(file => created.addExisting(file));
        return created;
    });
    const version = useSyncExternalStore(server.subscribe, server.getVersion);
    const [log, setLog] = useState<Array<{ id: number; line: string }>>([]);
    const write = useCallback(
        (line: string) => setLog(current => [...current.slice(-5), { id: (current.at(-1)?.id ?? 0) + 1, line }]),
        []
    );

    const list = useMemo(
        () => new ListValueBuilder().withItems(server.listItems()).build(),
        // A new list for every change, as the Mendix client delivers it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [server, version]
    );
    const empty = useMemo(() => new ListValueBuilder().withItems([]).build(), []);

    const createAction = useMemo<ActionValue>(
        () => ({
            canExecute: options.createAction !== "unavailable",
            isExecuting: false,
            execute: () => {
                if (options.createAction === "works") {
                    server.createObject();
                }
            }
        }),
        [server, options.createAction]
    );

    const nameOf = useCallback((id: string) => server.nameOf(id), [server]);
    const onSuccess = useMemo(
        () => (options.withActions ? logAction(write, "On upload success", nameOf) : undefined),
        [options.withActions, write, nameOf]
    );
    // The default failure action in the widget's module deletes the object that was created for the file.
    const onFailure = useMemo<ListActionValue | undefined>(
        () =>
            options.withActions
                ? ({
                      get: (item: ObjectItem) => ({
                          canExecute: true,
                          isExecuting: false,
                          execute: () => {
                              write(`On upload failure: ${nameOf(item.id) || "(new object)"} was deleted`);
                              server.removeById(item.id);
                          }
                      })
                  } as unknown as ListActionValue)
                : undefined,
        [options.withActions, write, nameOf, server]
    );
    const customButtons = useMemo<CustomButtonsType[]>(
        () =>
            options.customButtons
                ? [
                      {
                          buttonCaption: dynamic.available("Open details"),
                          buttonIcon: dynamic.available({ type: "glyph", iconClass: "glyphicon-info-sign" }),
                          buttonActionFile: logAction(write, "Open details", nameOf),
                          buttonActionImage: logAction(write, "Open details", nameOf),
                          buttonIsDefault: true,
                          buttonIsVisible: dynamic.available(true)
                      },
                      {
                          buttonCaption: dynamic.available("Approve"),
                          buttonIcon: dynamic.available({ type: "glyph", iconClass: "glyphicon-ok" }),
                          buttonActionFile: logAction(write, "Approve", nameOf),
                          buttonActionImage: logAction(write, "Approve", nameOf),
                          buttonIsDefault: false,
                          buttonIsVisible: dynamic.available(true)
                      }
                  ]
                : [],
        [options.customButtons, write, nameOf]
    );

    const texts = { ...englishTexts, ...options.texts };
    const text = (key: TextKey): DynamicValue<string> => dynamic.available(texts[key]);
    const files = options.uploadMode === "files";

    const props: FileUploaderContainerProps = {
        name: "fileUploader1",
        class: "",
        uploadMode: options.uploadMode,
        associatedFiles: files ? list : empty,
        associatedImages: files ? empty : list,
        readOnlyMode: options.readOnlyMode,
        createFileAction: files ? createAction : undefined,
        createImageAction: files ? undefined : createAction,
        allowedFileFormats: allowedFormats(options.formats),
        maxFilesPerUpload: dynamic.available(new Big(options.maxFilesPerUpload)),
        maxFilesPerBatch: dynamic.available(new Big(options.maxFilesPerBatch)),
        maxFileSize: options.maxFileSize,
        objectCreationTimeout: options.objectCreationTimeout,
        dropzoneIdleMessage: text("dropzoneIdleMessage"),
        dropzoneAcceptedMessage: text("dropzoneAcceptedMessage"),
        dropzoneRejectedMessage: text("dropzoneRejectedMessage"),
        uploadInProgressMessage: text("uploadInProgressMessage"),
        uploadQueuedMessage: text("uploadQueuedMessage"),
        uploadSuccessMessage: text("uploadSuccessMessage"),
        uploadFailureGenericMessage: text("uploadFailureGenericMessage"),
        uploadFailureInvalidFileFormatMessage: text("uploadFailureInvalidFileFormatMessage"),
        uploadFailureFileIsTooBigMessage: text("uploadFailureFileIsTooBigMessage"),
        uploadFailureTooManyFilesMessage: text("uploadFailureTooManyFilesMessage"),
        uploadLimitReachedMessage: text("uploadLimitReachedMessage"),
        unavailableCreateActionMessage: text("unavailableCreateActionMessage"),
        downloadButtonTextMessage: text("downloadButtonTextMessage"),
        removeButtonTextMessage: text("removeButtonTextMessage"),
        retryButtonTextMessage: text("retryButtonTextMessage"),
        removeSuccessMessage: text("removeSuccessMessage"),
        removeErrorMessage: text("removeErrorMessage"),
        onUploadSuccessFile: files ? onSuccess : undefined,
        onUploadSuccessImage: files ? undefined : onSuccess,
        onUploadFailureFile: files ? onFailure : undefined,
        onUploadFailureImage: files ? undefined : onFailure,
        enableCustomButtons: options.customButtons,
        customButtons
    };
    return { props, server, log };
}
