import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import badgeXml from "../src/Badge.xml?raw";
import type { BadgePreviewProps, TypeEnum } from "../typings/BadgeProps";

const definition = parseWidgetXml(badgeXml);

export const badgePaneTitle = "Edit Badge 'badge1'";

export interface PaneSettings {
    type: TypeEnum;
    value: string;
    className: string;
    onClick: "nothing" | "microflow";
}

export const defaultSettings: PaneSettings = {
    type: "badge",
    value: "Approved",
    className: "label-success",
    onClick: "nothing"
};

/** The Atlas classes that give a badge or a label its colour. Without one the widget uses the Atlas default. */
export const colorClasses = [
    "label-default",
    "label-primary",
    "label-secondary",
    "label-success",
    "label-info",
    "label-warning",
    "label-danger",
    "label-inverse"
] as const;

/**
 * The Badge's Studio Pro tabs. The General tab comes from Badge.xml. The Class property is a system property that
 * Studio Pro adds to every widget, so it is built here. The widget's editorConfig has no `getProperties` or `check`.
 */
export function badgeTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string) => void
): PaneTab[] {
    const general = tabsFromDefinition<BadgePreviewProps>(
        definition,
        { type: settings.type },
        {
            summaries: { value: settings.value, onClick: "Do nothing" },
            onChange: onChange && ((key, value) => onChange(key as keyof PaneSettings, String(value)))
        }
    )
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property => {
                    if (property.key === "value") {
                        return {
                            ...property,
                            staticText: undefined,
                            value: settings.value,
                            onChange: onChange && ((next: string | number) => onChange("value", String(next)))
                        };
                    }
                    if (property.key === "onClick") {
                        return choiceProperty(
                            "onClick",
                            property.caption,
                            settings.onClick,
                            [
                                ["nothing", "Do nothing"],
                                ["microflow", "Call a microflow"]
                            ],
                            onChange && (next => onChange("onClick", next))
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
                caption: "Appearance",
                properties: [
                    choiceProperty(
                        "className",
                        "Class",
                        settings.className,
                        [["", "None"], ...colorClasses.map((name): [string, string] => [name, name])],
                        onChange && (next => onChange("className", next))
                    )
                ]
            }
        ]
    };
    return [...general, common];
}
