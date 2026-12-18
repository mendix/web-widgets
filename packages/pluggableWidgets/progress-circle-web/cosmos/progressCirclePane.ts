import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/ProgressCircle.editorConfig";
import progressCircleXml from "../src/ProgressCircle.xml?raw";
import type { ProgressCircleContainerProps, ProgressCirclePreviewProps } from "../typings/ProgressCircleProps";

const definition = parseWidgetXml(progressCircleXml);

export const progressCirclePaneTitle = "Edit Progress circle 'progressCircle1'";

// What Studio Pro would show for the page's data.
const summaries = {
    dynamicCurrentValue: "Task.Done (Integer)",
    dynamicMinValue: "Task.Start (Integer)",
    dynamicMaxValue: "Task.Total (Integer)",
    expressionCurrentValue: "$Task/Done",
    expressionMinValue: "$Task/Start",
    expressionMaxValue: "$Task/Total",
    customLabel: "(widgets)"
};

/** The Bar color design property of Atlas. Primary is what the widget adds itself. */
export const colours: Array<[value: string, caption: string]> = [
    ["", "Primary"],
    ["widget-progress-circle-success", "Success"],
    ["widget-progress-circle-warning", "Warning"],
    ["widget-progress-circle-danger", "Danger"]
];

/** The Size design property of Atlas. Medium is what the widget adds itself. */
export const thicknesses: Array<[value: string, caption: string]> = [
    ["widget-progress-circle-thickness-small", "Small"],
    ["", "Medium"],
    ["widget-progress-circle-thickness-large", "Large"]
];

export type ClickSetting = "nothing" | "microflow";

export interface PaneView {
    click: ClickSetting;
    colour: string;
    thickness: string;
}

/**
 * The Progress circle's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * ProgressCircle.xml, and ProgressCircle.editorConfig hides and checks them, so the pane follows the code as Studio Pro
 * does. The Appearance tab holds the two design properties Atlas adds for this widget.
 */
export function progressCircleTabs(
    props: ProgressCircleContainerProps,
    view: PaneView,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const dynamicType = props.type === "dynamic";
    const expressionType = props.type === "expression";
    const general = tabsFromDefinition<ProgressCirclePreviewProps>(
        definition,
        props as unknown as Record<string, unknown>,
        {
            summaries,
            onChange,
            editor: { getProperties, check },
            editorValues: {
                dynamicCurrentValue: dynamicType ? "Task.Done" : "",
                dynamicMinValue: dynamicType ? "Task.Start" : "",
                dynamicMaxValue: dynamicType ? "Task.Total" : "",
                expressionCurrentValue: expressionType ? "$Task/Done" : "",
                expressionMinValue: expressionType ? "$Task/Start" : "",
                expressionMaxValue: expressionType ? "$Task/Total" : "",
                labelText: props.labelText?.value ?? "",
                onClick: view.click === "microflow" ? {} : null
            }
        }
    ).filter(tab => tab.groups.length > 0);
    const mapped = general.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && property.key === "labelText") {
                    return {
                        ...property,
                        staticText: undefined,
                        value: props.labelText?.value ?? "",
                        onChange: next => onChange("labelText", String(next))
                    };
                }
                if (property.key === "onClick") {
                    return choiceProperty<ClickSetting>(
                        "onClick",
                        property.caption,
                        view.click,
                        [
                            ["nothing", "Do nothing"],
                            ["microflow", "Call a microflow"]
                        ],
                        onChange && (next => onChange("click", next))
                    );
                }
                return property;
            })
        }))
    }));
    const appearance: PaneTab = {
        caption: "Appearance",
        groups: [
            {
                caption: "Design properties",
                properties: [
                    choiceProperty(
                        "colour",
                        "Bar color",
                        view.colour,
                        colours,
                        onChange && (next => onChange("colour", next))
                    ),
                    choiceProperty(
                        "thickness",
                        "Size",
                        view.thickness,
                        thicknesses,
                        onChange && (next => onChange("thickness", next))
                    )
                ]
            }
        ]
    };
    return [...mapped, appearance];
}
