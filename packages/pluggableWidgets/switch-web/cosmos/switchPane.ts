import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import switchXml from "../src/Switch.xml?raw";
import type { SwitchPreviewProps } from "../typings/SwitchProps";

const definition = parseWidgetXml(switchXml);

export const switchPaneTitle = "Edit Switch 'switch1'";

export interface PaneSettings {
    label: string;
    editability: "default" | "never";
    onChange: "nothing" | "microflow";
}

export const defaultSettings: PaneSettings = { label: "Notifications", editability: "default", onChange: "nothing" };

/**
 * The Switch's Studio Pro tabs. The General tab comes from Switch.xml. Label and Editability are system properties,
 * which Studio Pro adds to every input widget, so they are built here.
 */
export function switchTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string) => void
): PaneTab[] {
    const general = tabsFromDefinition<SwitchPreviewProps>(
        definition,
        {},
        {
            summaries: { booleanAttribute: "Task.Notifications (Boolean)", action: "Do nothing" }
        }
    )
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property =>
                    property.key === "action"
                        ? choiceProperty(
                              "action",
                              property.caption,
                              settings.onChange,
                              [
                                  ["nothing", "Do nothing"],
                                  ["microflow", "Call a microflow"]
                              ],
                              onChange && (next => onChange("onChange", next))
                          )
                        : property
                )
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
