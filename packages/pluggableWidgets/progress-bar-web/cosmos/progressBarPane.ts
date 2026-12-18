import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/ProgressBar.editorConfig";
import progressBarXml from "../src/ProgressBar.xml?raw";
import type { LabelTypeEnum, ProgressBarPreviewProps, TypeEnum } from "../typings/ProgressBarProps";

const definition = parseWidgetXml(progressBarXml);

export const progressBarPaneTitle = "Edit Progress Bar 'progressBar1'";

export interface PaneSettings {
    type: TypeEnum;
    staticCurrentValue: number;
    staticMinValue: number;
    staticMaxValue: number;
    showLabel: boolean;
    labelType: LabelTypeEnum;
    labelText: string;
    onClick: "nothing" | "microflow";
}

export const defaultSettings: PaneSettings = {
    type: "static",
    staticCurrentValue: 50,
    staticMinValue: 0,
    staticMaxValue: 100,
    showLabel: true,
    labelType: "percentage",
    labelText: "Uploading",
    onClick: "nothing"
};

// What Studio Pro would show for the fixtures' data.
const summaries = {
    dynamicCurrentValue: "Task.Progress (Integer)",
    dynamicMinValue: "Task.Start (Integer)",
    dynamicMaxValue: "Task.Total (Integer)",
    expressionCurrentValue: "$Task/Progress",
    expressionMinValue: "$Task/Start",
    expressionMaxValue: "$Task/Total",
    customLabel: "(widgets)"
};

/**
 * The Progress Bar's Studio Pro tabs with the values of these settings. The tabs, groups and properties come from
 * ProgressBar.xml, and ProgressBar.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function progressBarTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<ProgressBarPreviewProps>(
        definition,
        settings as unknown as Record<string, unknown>,
        {
            summaries,
            onChange: onChange && ((key, value) => onChange(key as keyof PaneSettings, value)),
            editor: { getProperties, check },
            editorValues: {
                dynamicCurrentValue: "Task.Progress",
                dynamicMinValue: "Task.Start",
                dynamicMaxValue: "Task.Total",
                expressionCurrentValue: "$Task/Progress",
                expressionMinValue: "$Task/Start",
                expressionMaxValue: "$Task/Total"
            }
        }
    ).filter(tab => tab.groups.length > 0);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (property.key === "labelText") {
                    return {
                        ...property,
                        staticText: undefined,
                        value: settings.labelText,
                        onChange: onChange && (next => onChange("labelText", String(next)))
                    };
                }
                if (property.key === "onClick") {
                    return {
                        ...choiceProperty(
                            "onClick",
                            property.caption,
                            settings.onClick,
                            [
                                ["nothing", "Do nothing"],
                                ["microflow", "Call a microflow"]
                            ],
                            onChange && (next => onChange("onClick", next))
                        ),
                        description: property.description
                    };
                }
                return property;
            })
        }))
    }));
}
