import type { CropperSettings } from "./useImageCropper";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/ImageCropper.editorConfig";
import imageCropperXml from "../src/ImageCropper.xml?raw";
import type { ImageCropperPreviewProps } from "../typings/ImageCropperProps";

const definition = parseWidgetXml(imageCropperXml);

export const imageCropperPaneTitle = "Edit Image Cropper 'imageCropper1'";

const expressionKeys = ["customAspectWidth", "customAspectHeight"] as const;

const textKeys = [
    "grayscaleCaption",
    "resetCaption",
    "zoomCaption",
    "noImageCaption",
    "rotateLeftLabel",
    "rotateRightLabel",
    "grayscaleAriaLabel",
    "resetAriaLabel",
    "zoomAriaLabel"
] as const;

const isIn = <T extends string>(keys: readonly T[], key: string): key is T => (keys as readonly string[]).includes(key);

/** The errors Studio Pro would show for these settings. The widget has to be left as it was while there are any. */
export function problemsOf(settings: CropperSettings): ReturnType<typeof check> {
    return check(settings as unknown as ImageCropperPreviewProps);
}

/**
 * The Image cropper's Studio Pro tabs, from ImageCropper.xml. ImageCropper.editorConfig hides the settings that do not
 * apply and checks the values, as in Studio Pro. The expressions and the captions are plain values here, and the action
 * is a choice.
 */
export function imageCropperTabs(
    settings: CropperSettings,
    onChange?: (key: keyof CropperSettings, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<ImageCropperPreviewProps>(
        definition,
        settings as unknown as Record<string, unknown>,
        {
            summaries: { image: "Task.Photo (image)" },
            onChange: onChange && ((key, value) => onChange(key as keyof CropperSettings, value)),
            editor: { getProperties, check }
        }
    );
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (isIn(expressionKeys, property.key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: settings[property.key],
                        onChange: onChange && (next => onChange(property.key as keyof CropperSettings, Number(next)))
                    };
                }
                if (isIn(textKeys, property.key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: settings[property.key],
                        onChange: onChange && (next => onChange(property.key as keyof CropperSettings, String(next)))
                    };
                }
                if (property.key === "onCropAction") {
                    return choiceProperty(
                        "onCropAction",
                        property.caption,
                        settings.onCrop,
                        [
                            ["nothing", "Do nothing"],
                            ["microflow", "Call a microflow"]
                        ],
                        onChange && (next => onChange("onCrop", next))
                    );
                }
                return property;
            })
        }))
    }));
}
