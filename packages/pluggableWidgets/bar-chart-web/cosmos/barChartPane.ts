import type { ComponentType, ReactNode } from "react";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/BarChart.editorConfig";
import barChartXml from "../src/BarChart.xml?raw";
import type {
    BarChartContainerProps,
    BarChartPreviewProps,
    SeriesPreviewType,
    SeriesType
} from "../typings/BarChartProps";

const definition = parseWidgetXml(barChartXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const barChartPaneTitle = "Edit Bar chart 'barChart1'";

/** The settings the pane edits as text, which the widget takes as dynamic values. */
export const textSettings = ["xAxisLabel", "yAxisLabel"];

/** A series in the form the editorConfig gets it, which is what Studio Pro gives it. */
function previewSeries(series: SeriesType): SeriesPreviewType {
    return {
        dataSet: series.dataSet,
        staticDataSource: series.staticDataSource ? {} : null,
        dynamicDataSource: series.dynamicDataSource ? {} : null,
        groupByAttribute: series.groupByAttribute ? "Sale.Year" : "",
        staticName: series.staticName?.value ?? "",
        dynamicName: series.dynamicName ? "'Sales ' + $Sale/Year" : "",
        staticXAttribute: series.staticXAttribute ? "Sale.Amount" : "",
        dynamicXAttribute: series.dynamicXAttribute ? "Sale.Amount" : "",
        staticYAttribute: series.staticYAttribute ? "Sale.Product" : "",
        dynamicYAttribute: series.dynamicYAttribute ? "Sale.Product" : "",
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
 * The Bar chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * BarChart.xml, and BarChart.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function barChartTabs(
    props: BarChartContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const count = props.series.length;
    const tabs = tabsFromDefinition<BarChartPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries: { series: `${count} ${count === 1 ? "item" : "items"}` },
        onChange,
        // Studio Pro on the desktop shows every option; "Enable advanced options" only exists in the web editor.
        editor: { getProperties: (values, properties) => getProperties(values, properties, "desktop"), check },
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
