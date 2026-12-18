import type { ComponentType, ReactNode } from "react";
import type { Problem } from "@mendix/pluggable-widgets-tools";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/ColumnChart.editorConfig";
import columnChartXml from "../src/ColumnChart.xml?raw";
import type {
    ColumnChartContainerProps,
    ColumnChartPreviewProps,
    SeriesPreviewType,
    SeriesType
} from "../typings/ColumnChartProps";

const definition = parseWidgetXml(columnChartXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const columnChartPaneTitle = "Edit Column chart 'columnChart1'";

/** The settings the pane edits as text, which the widget takes as dynamic values. */
export const textSettings = ["xAxisLabel", "yAxisLabel"];

/**
 * The widget's check does not look at the JSON settings, and the widget stops drawing when it reads broken JSON. So the
 * pane holds back such a setting, as Studio Pro would stop an app that cannot run.
 */
function jsonProblems(values: ColumnChartPreviewProps): Problem[] {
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

/** A series in the form the editorConfig gets it, which is what Studio Pro gives it. */
function previewSeries(series: SeriesType): SeriesPreviewType {
    return {
        dataSet: series.dataSet,
        staticDataSource: series.staticDataSource ? {} : null,
        dynamicDataSource: series.dynamicDataSource ? {} : null,
        groupByAttribute: series.groupByAttribute ? "Sale.Year" : "",
        staticName: series.staticName?.value ?? "",
        dynamicName: series.dynamicName ? "'Sales ' + $Sale/Year" : "",
        staticXAttribute: series.staticXAttribute ? "Sale.Product" : "",
        dynamicXAttribute: series.dynamicXAttribute ? "Sale.Product" : "",
        staticYAttribute: series.staticYAttribute ? "Sale.Amount" : "",
        dynamicYAttribute: series.dynamicYAttribute ? "Sale.Amount" : "",
        aggregationType: series.aggregationType,
        staticTooltipHoverText: series.staticTooltipHoverText ? "$Sale/Product" : "",
        dynamicTooltipHoverText: series.dynamicTooltipHoverText ? "$Sale/Product" : "",
        staticBarColor: series.staticBarColor ? "'#264ae5'" : "",
        dynamicBarColor: series.dynamicBarColor ? "'#264ae5'" : "",
        staticOnClickAction: series.staticOnClickAction ? {} : null,
        dynamicOnClickAction: series.dynamicOnClickAction ? {} : null,
        customSeriesOptions: series.customSeriesOptions
    };
}

/**
 * The Column chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * ColumnChart.xml, and ColumnChart.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function columnChartTabs(
    props: ColumnChartContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const count = props.series.length;
    const tabs = tabsFromDefinition<ColumnChartPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries: { series: `${count} ${count === 1 ? "item" : "items"}` },
        onChange,
        // Studio Pro on the desktop shows every option; "Enable advanced options" only exists in the web editor.
        editor: {
            getProperties: (values, properties) => getProperties(values, properties, "desktop"),
            check: values => [...check(values), ...jsonProblems(values)]
        },
        editorValues: {
            playground: noWidgets,
            series: props.series.map(previewSeries),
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
