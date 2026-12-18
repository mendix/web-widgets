import type { Properties } from "@mendix/pluggable-widgets-tools";
import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/ColorPicker.editorConfig";
import colorPickerXml from "../src/ColorPicker.xml?raw";
import type { ColorPickerPreviewProps, FormatEnum, ModeEnum, TypeEnum } from "../typings/ColorPickerProps";

const definition = parseWidgetXml(colorPickerXml);

export const colorPickerPaneTitle = "Edit Color picker 'colorPicker1'";

export interface PaneSettings {
    advanced: boolean;
    mode: ModeEnum;
    type: TypeEnum;
    format: FormatEnum;
    palette: boolean;
    action: "nothing" | "microflow";
    label: string;
    editability: "default" | "never";
}

export const defaultSettings: PaneSettings = {
    advanced: true,
    mode: "inline",
    type: "sketch",
    format: "hex",
    palette: true,
    action: "nothing",
    label: "Brand colour",
    editability: "default"
};

/**
 * The Color picker's Studio Pro tabs. The tabs, groups and properties come from ColorPicker.xml, and
 * ColorPicker.editorConfig hides them, so the pane follows the code as Studio Pro does. The widget has no `check`.
 * Label and Editability are system properties that Studio Pro adds to every input widget, so they are built here.
 */
export function colorPickerTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string | number | boolean) => void
): PaneTab[] {
    const values = {
        advanced: settings.advanced,
        mode: settings.mode,
        type: settings.type,
        format: settings.format
    };
    const general = tabsFromDefinition<ColorPickerPreviewProps>(definition, values, {
        summaries: {
            colorAttribute: "Task.BrandColour (String)",
            invalidFormatMessage: "Invalid format, color value should be of format like :colors:"
        },
        onChange: onChange && ((key, value) => onChange(key as keyof PaneSettings, value)),
        editor: { getProperties: (preview, defaults): Properties => getProperties(preview, defaults, "desktop") }
    })
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property => {
                    if (property.key === "defaultColors") {
                        return choiceProperty(
                            "palette",
                            property.caption,
                            settings.palette ? "palette" : "none",
                            [
                                ["none", "None"],
                                ["palette", "5 brand colours"]
                            ],
                            onChange && (next => onChange("palette", next === "palette"))
                        );
                    }
                    if (property.key === "onChange") {
                        return choiceProperty(
                            "action",
                            property.caption,
                            settings.action,
                            [
                                ["nothing", "Do nothing"],
                                ["microflow", "Call a microflow"]
                            ],
                            onChange && (next => onChange("action", next))
                        );
                    }
                    return property;
                })
            }))
        }));
    const common: PaneTab = {
        caption: "Common",
        groups: [
            {
                caption: "Label",
                properties: [
                    {
                        key: "label",
                        caption: "Caption",
                        value: settings.label,
                        onChange: onChange && (next => onChange("label", String(next)))
                    }
                ]
            },
            {
                caption: "Editability",
                properties: [
                    choiceProperty(
                        "editability",
                        "Editable",
                        settings.editability,
                        [
                            ["default", "Default"],
                            ["never", "Never"]
                        ],
                        onChange && (next => onChange("editability", next))
                    )
                ]
            }
        ]
    };
    return [...general, common];
}
