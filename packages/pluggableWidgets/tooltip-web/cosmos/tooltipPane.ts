import { ComponentType, ReactNode } from "react";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/Tooltip.editorConfig";
import tooltipXml from "../src/Tooltip.xml?raw";
import type { TooltipContainerProps, TooltipPreviewProps } from "../typings/TooltipProps";

const definition = parseWidgetXml(tooltipXml);

const widgets = (count: number): { widgetCount: number; renderer: ComponentType<{ children: ReactNode }> } => ({
    widgetCount: count,
    renderer: () => null
});

export const tooltipPaneTitle = "Edit Tooltip 'tooltip1'";

/**
 * The Tooltip's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * Tooltip.xml, and Tooltip.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function tooltipTabs(
    props: TooltipContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<TooltipPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        onChange,
        editor: { getProperties, check },
        editorValues: {
            trigger: widgets(1),
            htmlMessage: widgets(props.htmlMessage ? 1 : 0),
            textMessage: props.textMessage?.value ?? ""
        }
    }).filter(tab => tab.groups.length > 0);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && property.key === "textMessage") {
                    return {
                        ...property,
                        staticText: undefined,
                        value: props.textMessage?.value ?? "",
                        onChange: next => onChange("textMessage", String(next))
                    };
                }
                return property;
            })
        }))
    }));
}
