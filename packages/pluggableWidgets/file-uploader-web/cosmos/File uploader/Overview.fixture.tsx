import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { Demo } from "../Demo";
import { defaultSettings, fileUploaderPaneTitle, fileUploaderTabs, PaneSettings } from "../fileUploaderPane";
import type { FormatPreset, TextKey } from "../useFileUploader";

const files = [
    { name: "annual-report.pdf", size: 482_000, mimeType: "application/pdf" },
    { name: "budget.csv", size: 12_400, mimeType: "text/csv" }
];

const images = [
    { name: "office.png", size: 54_000, mimeType: "image/png", color: "#3a6ea5" },
    { name: "team.png", size: 61_000, mimeType: "image/png", color: "#7a5aa6" }
];

function update(settings: PaneSettings, key: string, value: string | number | boolean): PaneSettings {
    switch (key) {
        case "enableCustomButtons":
            return { ...settings, customButtons: Boolean(value) };
        case "uploadMode":
            return { ...settings, uploadMode: value as PaneSettings["uploadMode"] };
        case "formats":
            return { ...settings, formats: value as FormatPreset };
        case "withActions":
        case "readOnlyMode":
        case "maxFileSize":
        case "maxFilesPerUpload":
        case "maxFilesPerBatch":
        case "objectCreationTimeout":
            return { ...settings, [key]: value };
        default:
            return { ...settings, texts: { ...settings.texts, [key as TextKey]: String(value) } };
    }
}

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const tabs = fileUploaderTabs(settings, (key, value) => setSettings(current => update(current, key, value)));
    return (
        <StudioPro title={fileUploaderPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the File uploader is for.</strong> It lets a person add files, or images, to the current
                object by dragging them onto a drop zone or choosing them in the file dialog. A Mendix developer
                connects it to an association, sets which formats, how big and how many files are allowed, and gets the
                list of uploaded files with download and remove buttons. It suits attachments on a form.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Demo
                key={JSON.stringify(settings)}
                options={{
                    uploadMode: settings.uploadMode,
                    readOnlyMode: settings.readOnlyMode,
                    formats: settings.formats,
                    maxFileSize: settings.maxFileSize,
                    maxFilesPerUpload: settings.maxFilesPerUpload,
                    maxFilesPerBatch: settings.maxFilesPerBatch,
                    objectCreationTimeout: settings.objectCreationTimeout,
                    customButtons: settings.customButtons,
                    withActions: settings.withActions,
                    texts: settings.texts,
                    existing: settings.uploadMode === "images" ? images : files
                }}
            />
        </StudioPro>
    );
}
