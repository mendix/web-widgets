import type { ComponentType, ReactNode } from "react";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/HeatMap.editorConfig";
import heatMapXml from "../src/HeatMap.xml?raw";
import type { HeatMapContainerProps, HeatMapPreviewProps } from "../typings/HeatMapProps";

const definition = parseWidgetXml(heatMapXml);

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

export const heatMapPaneTitle = "Edit Heatmap chart 'heatMap1'";

/** The settings the pane edits as text, which the widget takes as dynamic values. */
export const textSettings = ["xAxisLabel", "yAxisLabel"];

/**
 * The Heatmap chart's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * HeatMap.xml, and HeatMap.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function heatMapTabs(
    props: HeatMapContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const colors = props.scaleColors.length;
    const tabs = tabsFromDefinition<HeatMapPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries: { scaleColors: `${colors} ${colors === 1 ? "item" : "items"}` },
        onChange,
        // Studio Pro on the desktop shows every option; "Enable advanced options" only exists in the web editor.
        editor: { getProperties: (values, properties) => getProperties(values, properties, "desktop"), check },
        editorValues: {
            playground: noWidgets,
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
