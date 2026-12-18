import type { ComponentType, ReactNode } from "react";
import { PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/PieChart.editorConfig";
import pieChartXml from "../src/PieChart.xml?raw";
import type { PieChartContainerProps, PieChartPreviewProps } from "../typings/PieChartProps";

const definition = parseWidgetXml(pieChartXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const pieChartPaneTitle = "Edit Pie chart 'pieChart1'";

/**
 * The Pie chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * PieChart.xml, and PieChart.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function pieChartTabs(
    props: PieChartContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    return tabsFromDefinition<PieChartPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries: {},
        onChange,
        // Studio Pro on the desktop shows every option; "Enable advanced options" only exists in the web editor.
        editor: { getProperties: (values, properties) => getProperties(values, properties, "desktop"), check },
        editorValues: {
            playground: noWidgets,
            seriesDataSource: {},
            seriesName: "$Sale/Product",
            seriesValueAttribute: "Sale.Amount",
            seriesSortAttribute: props.seriesSortAttribute ? "Sale.Order" : "",
            seriesColorAttribute: props.seriesColorAttribute ? "$Sale/Color" : "",
            seriesItemSelection: props.seriesItemSelection ? "Single" : "None",
            tooltipHoverText: props.tooltipHoverText ? "$Sale/Note" : "",
            onClickAction: props.onClickAction ? {} : null
        }
    }).filter(tab => tab.groups.length > 0);
}
