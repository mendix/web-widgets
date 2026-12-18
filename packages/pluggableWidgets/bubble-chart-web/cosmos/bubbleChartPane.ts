import type { ComponentType, ReactNode } from "react";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/BubbleChart.editorConfig";
import bubbleChartXml from "../src/BubbleChart.xml?raw";
import type {
    BubbleChartContainerProps,
    BubbleChartPreviewProps,
    LinesPreviewType,
    LinesType
} from "../typings/BubbleChartProps";

const definition = parseWidgetXml(bubbleChartXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const bubbleChartPaneTitle = "Edit Bubble chart 'bubbleChart1'";

/** The settings the pane edits as text, which the widget takes as dynamic values. */
export const textSettings = ["xAxisLabel", "yAxisLabel"];

/** A line in the form the editorConfig gets it, which is what Studio Pro gives it. */
function previewLine(line: LinesType): LinesPreviewType {
    return {
        dataSet: line.dataSet,
        staticDataSource: line.staticDataSource ? {} : null,
        dynamicDataSource: line.dynamicDataSource ? {} : null,
        groupByAttribute: line.groupByAttribute ? "Company.Region" : "",
        staticName: line.staticName?.value ?? "",
        dynamicName: line.dynamicName ? "$Company/Region" : "",
        staticXAttribute: line.staticXAttribute ? "Company.Revenue" : "",
        dynamicXAttribute: line.dynamicXAttribute ? "Company.Revenue" : "",
        staticYAttribute: line.staticYAttribute ? "Company.Margin" : "",
        dynamicYAttribute: line.dynamicYAttribute ? "Company.Margin" : "",
        aggregationType: line.aggregationType,
        staticSizeAttribute: line.staticSizeAttribute ? "Company.Staff" : "",
        dynamicSizeAttribute: line.dynamicSizeAttribute ? "Company.Staff" : "",
        autosize: line.autosize,
        sizeref: line.sizeref,
        staticTooltipHoverText: line.staticTooltipHoverText ? "$Company/Name" : "",
        dynamicTooltipHoverText: line.dynamicTooltipHoverText ? "$Company/Name" : "",
        staticMarkerColor: line.staticMarkerColor ? "'#264ae5'" : "",
        dynamicMarkerColor: line.dynamicMarkerColor ? "'#264ae5'" : "",
        staticOnClickAction: line.staticOnClickAction ? {} : null,
        dynamicOnClickAction: line.dynamicOnClickAction ? {} : null,
        customSeriesOptions: line.customSeriesOptions
    };
}

/**
 * The Bubble chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * BubbleChart.xml, and BubbleChart.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function bubbleChartTabs(
    props: BubbleChartContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const count = props.lines.length;
    const tabs = tabsFromDefinition<BubbleChartPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries: { lines: `${count} ${count === 1 ? "item" : "items"}` },
        onChange,
        // Studio Pro on the desktop shows every option; "Enable advanced options" only exists in the web editor.
        editor: { getProperties: (values, properties) => getProperties(values, properties, "desktop"), check },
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
