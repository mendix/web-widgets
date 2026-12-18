import { defaultSettings, SignatureSettings } from "./useSignature";
import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { getProperties } from "../src/Signature.editorConfig";
import signatureXml from "../src/Signature.xml?raw";
import type { SignaturePreviewProps } from "../typings/SignatureProps";

const definition = parseWidgetXml(signatureXml);

export const signaturePaneTitle = "Edit Signature 'signature1'";

export interface PaneSettings extends SignatureSettings {
    label: string;
    fileName: string;
    hasSignatureAttribute: "none" | "bound";
    onSignEndAction: "nothing" | "microflow";
    editability: "default" | "never";
}

export const defaultPaneSettings: PaneSettings = {
    ...defaultSettings,
    label: "Your signature",
    fileName: "",
    hasSignatureAttribute: "none",
    onSignEndAction: "nothing",
    editability: "default"
};

const summaries = {
    imageSource: "Task.Signature (Image)",
    ariaRequired: "false",
    ariaLabel: "Signature canvas"
};

/**
 * The Signature's Studio Pro tabs. The tabs, groups and properties come from Signature.xml and the editorConfig hides
 * the height settings that don't apply, as Studio Pro does. The widget has no `check`, so every value is allowed. The
 * Boolean attribute, the file name and the action have no simple value, so they are choices or text here. Label and
 * Editability are system properties, which Studio Pro adds to every input widget, so they are built here.
 */
export function signatureTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string | number | boolean) => void
): PaneTab[] {
    const general = tabsFromDefinition<SignaturePreviewProps>(
        definition,
        settings as unknown as Record<string, unknown>,
        {
            summaries,
            onChange: onChange && ((key, value) => onChange(key as keyof PaneSettings, value)),
            editor: { getProperties }
        }
    ).map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map(property => {
                switch (property.key) {
                    case "fileName":
                        return {
                            ...property,
                            staticText: undefined,
                            value: settings.fileName,
                            onChange: onChange && ((next: string | number) => onChange("fileName", String(next)))
                        };
                    case "hasSignatureAttribute":
                        return choiceProperty<PaneSettings["hasSignatureAttribute"]>(
                            "hasSignatureAttribute",
                            property.caption,
                            settings.hasSignatureAttribute,
                            [
                                ["none", "(none)"],
                                ["bound", "Task.HasSignature (Boolean)"]
                            ],
                            onChange && (next => onChange("hasSignatureAttribute", next))
                        );
                    case "onSignEndAction":
                        return choiceProperty<PaneSettings["onSignEndAction"]>(
                            "onSignEndAction",
                            property.caption,
                            settings.onSignEndAction,
                            [
                                ["nothing", "Do nothing"],
                                ["microflow", "Call a microflow"]
                            ],
                            onChange && (next => onChange("onSignEndAction", next))
                        );
                    default:
                        return property;
                }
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
                    choiceProperty<PaneSettings["editability"]>(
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
