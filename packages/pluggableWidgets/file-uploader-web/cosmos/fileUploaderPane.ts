import {
    englishTexts,
    formatChoices,
    FormatPreset,
    previewFormats,
    TextKey,
    textKeys,
    UploaderOptions
} from "./useFileUploader";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/FileUploader.editorConfig";
import fileUploaderXml from "../src/FileUploader.xml?raw";
import type { FileUploaderPreviewProps } from "../typings/FileUploaderProps";

const definition = parseWidgetXml(fileUploaderXml);

export const fileUploaderPaneTitle = "Edit File uploader 'fileUploader1'";

export type PaneSettings = Pick<
    UploaderOptions,
    | "uploadMode"
    | "readOnlyMode"
    | "formats"
    | "maxFileSize"
    | "maxFilesPerUpload"
    | "maxFilesPerBatch"
    | "objectCreationTimeout"
    | "customButtons"
    | "withActions"
> & { texts: Record<TextKey, string> };

export const defaultSettings: PaneSettings = {
    uploadMode: "files",
    readOnlyMode: false,
    formats: "any",
    maxFileSize: 25,
    maxFilesPerUpload: 10,
    maxFilesPerBatch: 0,
    objectCreationTimeout: 10,
    customButtons: false,
    withActions: true,
    texts: englishTexts
};

const actionKeys = ["onUploadSuccessFile", "onUploadSuccessImage", "onUploadFailureFile", "onUploadFailureImage"];

/**
 * The File uploader's Studio Pro tabs with the values of these settings. The tabs and properties come from
 * FileUploader.xml and FileUploader.editorConfig hides the ones that don't apply, so the pane follows the code as
 * Studio Pro does. The widget has no `check`, so every setting is allowed.
 */
export function fileUploaderTabs(
    settings: PaneSettings,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<FileUploaderPreviewProps>(
        definition,
        {
            uploadMode: settings.uploadMode,
            readOnlyMode: settings.readOnlyMode,
            maxFileSize: settings.maxFileSize,
            objectCreationTimeout: settings.objectCreationTimeout,
            enableCustomButtons: settings.customButtons
        },
        {
            summaries: {
                associatedFiles: "Context object > UploadedFile_FileUploadContext (reference set)",
                associatedImages: "Context object > UploadedImage_FileUploadContext (reference set)",
                createFileAction: "Call a nanoflow: ACT_CreateUploadedFileDocument",
                createImageAction: "Call a nanoflow: ACT_CreateUploadedImageDocument",
                customButtons: settings.customButtons ? "2 buttons: Open details, Approve" : "No buttons"
            },
            onChange,
            editor: { getProperties },
            editorValues: {
                allowedFileFormats: previewFormats(settings.formats),
                customButtons: [],
                associatedFiles: {},
                associatedImages: {},
                createFileAction: {},
                createImageAction: {}
            } as Partial<FileUploaderPreviewProps>
        }
    );
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && (textKeys as readonly string[]).includes(property.key)) {
                    const key = property.key as TextKey;
                    return {
                        ...property,
                        staticText: undefined,
                        value: settings.texts[key],
                        onChange: next => onChange(key, String(next))
                    };
                }
                if (onChange && (property.key === "maxFilesPerUpload" || property.key === "maxFilesPerBatch")) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: settings[property.key],
                        onChange: next => onChange(property.key, Number(next))
                    };
                }
                if (onChange && property.key === "allowedFileFormats") {
                    return {
                        ...choiceProperty<FormatPreset>(
                            "allowedFileFormats",
                            property.caption,
                            settings.formats,
                            formatChoices,
                            next => onChange("formats", next)
                        ),
                        description: property.description
                    };
                }
                if (onChange && actionKeys.includes(property.key)) {
                    return {
                        ...choiceProperty(
                            property.key,
                            property.caption,
                            settings.withActions ? "microflow" : "nothing",
                            [
                                ["nothing", "Do nothing"],
                                ["microflow", "Call a microflow"]
                            ],
                            next => onChange("withActions", next === "microflow")
                        ),
                        description: property.description
                    };
                }
                return property;
            })
        }))
    }));
}
