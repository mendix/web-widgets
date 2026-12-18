import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import badgeButtonXml from "../src/BadgeButton.xml?raw";
import type { BadgeButtonPreviewProps } from "../typings/BadgeButtonProps";

const definition = parseWidgetXml(badgeButtonXml);

export const badgeButtonPaneTitle = "Edit Badge button 'badgeButton1'";

export interface PaneSettings {
    label: string;
    value: string;
    className: string;
    onClick: "nothing" | "microflow";
}

export const defaultSettings: PaneSettings = { label: "Messages", value: "3", className: "", onClick: "nothing" };

/** The classes Atlas buttons come in. The widget adds btn-primary when the class holds none of the first five. */
export const buttonClasses: Array<[value: string, caption: string]> = [
    ["", "None (btn-primary)"],
    ["btn-secondary", "btn-secondary"],
    ["btn-success", "btn-success"],
    ["btn-warning", "btn-warning"],
    ["btn-danger", "btn-danger"]
];

/**
 * The Badge button's Studio Pro tabs. The tabs come from BadgeButton.xml, with the Caption and the Value as the
 * texts a developer types, and the Appearance tab holds the Class every widget has. The widget has no editorConfig,
 * so every setting is allowed.
 */
export function badgeButtonTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string) => void
): PaneTab[] {
    const general = tabsFromDefinition<BadgeButtonPreviewProps>(
        definition,
        {},
        { summaries: { label: settings.label, value: settings.value, onClickEvent: "Do nothing" } }
    )
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property => {
                    if (property.key === "label" || property.key === "value") {
                        return {
                            ...property,
                            staticText: undefined,
                            value: settings[property.key],
                            onChange:
                                onChange &&
                                ((next: string | number) => onChange(property.key as "label" | "value", String(next)))
                        };
                    }
                    return property.key === "onClickEvent"
                        ? choiceProperty(
                              "onClickEvent",
                              property.caption,
                              settings.onClick,
                              [
                                  ["nothing", "Do nothing"],
                                  ["microflow", "Call a microflow"]
                              ],
                              onChange && (next => onChange("onClick", next))
                          )
                        : property;
                })
            }))
        }));
    const appearance: PaneTab = {
        caption: "Appearance",
        groups: [
            {
                caption: "Class",
                properties: [
                    choiceProperty(
                        "class",
                        "Class",
                        settings.className,
                        buttonClasses,
                        onChange && (next => onChange("className", next))
                    )
                ]
            }
        ]
    };
    return [...general, appearance];
}
