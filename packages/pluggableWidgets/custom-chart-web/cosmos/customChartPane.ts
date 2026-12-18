import type { ComponentType, ReactNode } from "react";
import type { Problem } from "@mendix/pluggable-widgets-tools";
import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/CustomChart.editorConfig";
import customChartXml from "../src/CustomChart.xml?raw";
import type { CustomChartContainerProps, CustomChartPreviewProps } from "../typings/CustomChartProps";

const definition = parseWidgetXml(customChartXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const customChartPaneTitle = "Edit Custom chart 'customChart1'";

/** What each JSON setting has to be: the widget reads data as a list of traces, and layout and options as objects. */
const jsonSettings = {
    dataStatic: "list",
    sampleData: "list",
    layoutStatic: "object",
    sampleLayout: "object",
    configurationOptions: "object"
} as const;

/**
 * The widget's check does not look at the JSON settings, and the widget draws nothing (or ignores the setting) when it
 * cannot read them. So the pane holds back such a setting, as Studio Pro would stop an app that cannot run.
 */
function jsonProblems(values: CustomChartPreviewProps): Problem[] {
    return (Object.keys(jsonSettings) as Array<keyof typeof jsonSettings>).flatMap(property => {
        const text = values[property];
        if (!text.trim()) {
            return [];
        }
        let parsed: unknown;
        try {
            parsed = JSON.parse(text);
        } catch {
            return [
                {
                    property,
                    message:
                        "This is not valid JSON. Studio Pro does not check it, and the widget ignores it and logs an error."
                }
            ];
        }
        const expected = jsonSettings[property];
        const isList = Array.isArray(parsed);
        const isObject = typeof parsed === "object" && parsed !== null && !isList;
        if ((expected === "list" && !isList) || (expected === "object" && !isObject)) {
            return [
                {
                    property,
                    message: `The widget expects a JSON ${expected === "list" ? "list of traces, like [{...}]" : "object, like {...}"}.`
                }
            ];
        }
        return [];
    });
}

/**
 * The Custom chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * CustomChart.xml, and CustomChart.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function customChartTabs(
    props: CustomChartContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<CustomChartPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries: {
            dataAttribute: props.dataAttribute ? "ChartData.Json" : "(none)",
            layoutAttribute: props.layoutAttribute ? "ChartData.Layout" : "(none)",
            eventDataAttribute: props.eventDataAttribute ? "ChartData.Event" : "(none)",
            onClick: props.onClick ? "(action)" : "Do nothing"
        },
        onChange,
        editor: { getProperties, check: values => [...check(values), ...jsonProblems(values)] },
        editorValues: { playground: noWidgets }
    }).filter(tab => tab.groups.length > 0);
}
