import type { ComponentType, ReactNode } from "react";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/AreaChart.editorConfig";
import areaChartXml from "../src/AreaChart.xml?raw";
import type {
    AreaChartContainerProps,
    AreaChartPreviewProps,
    SeriesPreviewType,
    SeriesType
} from "../typings/AreaChartProps";

const definition = parseWidgetXml(areaChartXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const areaChartPaneTitle = "Edit Area chart 'areaChart1'";

/** The settings the pane edits as text, which the widget takes as dynamic values. */
export const textSettings = ["xAxisLabel", "yAxisLabel"];

/** A series in the form the editorConfig gets it, which is what Studio Pro gives it. */
function previewSeries(series: SeriesType): SeriesPreviewType {
    return {
        dataSet: series.dataSet,
        staticDataSource: series.staticDataSource ? {} : null,
        dynamicDataSource: series.dynamicDataSource ? {} : null,
        groupByAttribute: series.groupByAttribute ? "Visit.Year" : "",
        staticName: series.staticName?.value ?? "",
        dynamicName: series.dynamicName ? "'Visits ' + $Visit/Year" : "",
        staticXAttribute: series.staticXAttribute ? "Visit.Month" : "",
        dynamicXAttribute: series.dynamicXAttribute ? "Visit.Month" : "",
        staticYAttribute: series.staticYAttribute ? "Visit.Amount" : "",
        dynamicYAttribute: series.dynamicYAttribute ? "Visit.Amount" : "",
        aggregationType: series.aggregationType,
        staticTooltipHoverText: series.staticTooltipHoverText ? "$Visit/Month" : "",
        dynamicTooltipHoverText: series.dynamicTooltipHoverText ? "$Visit/Month" : "",
        interpolation: series.interpolation,
        lineStyle: series.lineStyle,
        staticLineColor: series.staticLineColor ? "'#264ae5'" : "",
        dynamicLineColor: series.dynamicLineColor ? "'#264ae5'" : "",
        staticMarkerColor: series.staticMarkerColor ? "'#264ae5'" : "",
        dynamicMarkerColor: series.dynamicMarkerColor ? "'#264ae5'" : "",
        staticFillColor: series.staticFillColor ? "'#264ae5'" : "",
        dynamicFillColor: series.dynamicFillColor ? "'#264ae5'" : "",
        staticOnClickAction: series.staticOnClickAction ? {} : null,
        dynamicOnClickAction: series.dynamicOnClickAction ? {} : null,
        customSeriesOptions: series.customSeriesOptions
    };
}

/**
 * The Area chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * AreaChart.xml, and AreaChart.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function areaChartTabs(
    props: AreaChartContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const count = props.series.length;
    const tabs = tabsFromDefinition<AreaChartPreviewProps>(definition, props as unknown as Record<string, unknown>, {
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
