import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import fieldsetXml from "../src/Fieldset.xml?raw";
import type { FieldsetPreviewProps } from "../typings/FieldsetProps";

const definition = parseWidgetXml(fieldsetXml);

export const fieldsetPaneTitle = "Edit Fieldset 'fieldset1'";

export interface PaneSettings {
    legend: string;
    name: string;
    className: string;
    tabIndex: "" | "0";
}

export const defaultSettings: PaneSettings = { legend: "Address", name: "fieldset1", className: "", tabIndex: "" };

/** Atlas classes a developer can put in the Class property of a Fieldset to change how the group looks. */
export const designClasses = ["well", "spacing-outer-top-large"] as const;

/**
 * The Fieldset's Studio Pro tabs. The General tab comes from Fieldset.xml. Name, Tab index and Class are system
 * properties that Studio Pro adds to every widget, so the Common tab is built here. The widget's editorConfig has no
 * `getProperties` or `check`, so every setting is allowed.
 */
export function fieldsetTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string) => void
): PaneTab[] {
    const general = tabsFromDefinition<FieldsetPreviewProps>(
        definition,
        {},
        {
            summaries: { content: "(widgets)" },
            onChange: onChange && ((key, value) => onChange(key as keyof PaneSettings, String(value)))
        }
    )
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property =>
                    property.key === "legend"
                        ? {
                              ...property,
                              staticText: undefined,
                              value: settings.legend,
                              onChange: onChange && ((next: string | number) => onChange("legend", String(next)))
                          }
                        : property
                )
            }))
        }));
    const common: PaneTab = {
        caption: "Common",
        groups: [
            {
                caption: "Common",
                properties: [
                    {
                        key: "name",
                        caption: "Name",
                        value: settings.name,
                        onChange: onChange && (next => onChange("name", String(next)))
                    },
                    choiceProperty<"" | "0">(
                        "tabIndex",
                        "Tab index",
                        settings.tabIndex,
                        [
                            ["", "Not set"],
                            ["0", "0"]
                        ],
                        onChange && (next => onChange("tabIndex", next))
                    )
                ]
            },
            {
                caption: "Appearance",
                properties: [
                    choiceProperty(
                        "className",
                        "Class",
                        settings.className,
                        [["", "None"], ...designClasses.map((name): [string, string] => [name, name])],
                        onChange && (next => onChange("className", next))
                    )
                ]
            }
        ]
    };
    return [...general, common];
}
