import type { ComponentType, ReactNode } from "react";
import type { Problem } from "@mendix/pluggable-widgets-tools";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/TimeSeries.editorConfig";
import timeSeriesXml from "../src/TimeSeries.xml?raw";
import type {
    LinesPreviewType,
    LinesType,
    TimeSeriesContainerProps,
    TimeSeriesPreviewProps
} from "../typings/TimeSeriesProps";

const definition = parseWidgetXml(timeSeriesXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const timeSeriesPaneTitle = "Edit Time series chart 'timeSeries1'";

/** The settings the pane edits as text, which the widget takes as dynamic values. */
export const textSettings = ["xAxisLabel", "yAxisLabel"];

/**
 * The widget's check does not look at the JSON settings, and the widget stops drawing when it reads broken JSON. So the
 * pane holds back such a setting, as Studio Pro would stop an app that cannot run.
 */
function jsonProblems(values: TimeSeriesPreviewProps): Problem[] {
    return (["customLayout", "customConfigurations"] as const).flatMap(property => {
        try {
            if (values[property].trim()) {
                JSON.parse(values[property]);
            }
            return [];
        } catch {
            return [
                {
                    property,
                    message:
                        "This is not valid JSON. Studio Pro does not check it, and the widget stops drawing when it reads it."
                }
            ];
        }
    });
}

/** A line in the form the editorConfig gets it, which is what Studio Pro gives it. */
function previewLine(line: LinesType): LinesPreviewType {
    return {
        dataSet: line.dataSet,
        staticDataSource: line.staticDataSource ? {} : null,
        dynamicDataSource: line.dynamicDataSource ? {} : null,
        groupByAttribute: line.groupByAttribute ? "Visit.Channel" : "",
        staticName: line.staticName?.value ?? "",
        dynamicName: line.dynamicName ? "$Visit/Channel" : "",
        staticXAttribute: line.staticXAttribute ? "Visit.Day" : "",
        dynamicXAttribute: line.dynamicXAttribute ? "Visit.Day" : "",
        staticYAttribute: line.staticYAttribute ? "Visit.Visits" : "",
        dynamicYAttribute: line.dynamicYAttribute ? "Visit.Visits" : "",
        aggregationType: line.aggregationType,
        staticTooltipHoverText: line.staticTooltipHoverText ? "$Visit/Channel" : "",
        dynamicTooltipHoverText: line.dynamicTooltipHoverText ? "$Visit/Channel" : "",
        interpolation: line.interpolation,
        lineStyle: line.lineStyle,
        lineColor: line.lineColor?.value ?? "",
        markerColor: line.markerColor?.value ?? "",
        enableFillArea: line.enableFillArea,
        fillColor: line.fillColor?.value ?? "",
        staticOnClickAction: line.staticOnClickAction ? {} : null,
        dynamicOnClickAction: line.dynamicOnClickAction ? {} : null,
        customSeriesOptions: line.customSeriesOptions
    };
}

/**
 * The Time series chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * TimeSeries.xml, and TimeSeries.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function timeSeriesTabs(
    props: TimeSeriesContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const count = props.lines.length;
    const tabs = tabsFromDefinition<TimeSeriesPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries: { lines: `${count} ${count === 1 ? "item" : "items"}` },
        onChange,
        // Studio Pro on the desktop shows every option; "Enable advanced options" only exists in the web editor.
        editor: {
            getProperties: (values, properties) => getProperties(values, properties, "desktop"),
            check: values => [...check(values), ...jsonProblems(values)]
        },
        editorValues: {
            playground: noWidgets,
            lines: props.lines.map(previewLine),
            xAxisLabel: props.xAxisLabel?.value ?? "",
            yAxisLabel: props.yAxisLabel?.value ?? ""
        }
    }).filter(tab => tab.groups.length > 0);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && textSettings.includes(property.key)) {
                    const value = (props as unknown as Record<string, { value?: string } | undefined>)[property.key];
                    return {
                        ...property,
                        staticText: undefined,
                        value: value?.value ?? "",
                        onChange: next => onChange(property.key, String(next))
                    };
                }
                return property;
            })
        }))
    }));
}
