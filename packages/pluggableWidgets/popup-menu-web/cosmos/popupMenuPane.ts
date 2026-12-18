import { ComponentType, ReactNode } from "react";
import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/PopupMenu.editorConfig";
import popupMenuXml from "../src/PopupMenu.xml?raw";
import type { PopupMenuContainerProps, PopupMenuPreviewProps } from "../typings/PopupMenuProps";

const definition = parseWidgetXml(popupMenuXml);

const widgets = (count: number): { widgetCount: number; renderer: ComponentType<{ children: ReactNode }> } => ({
    widgetCount: count,
    renderer: () => null
});

export const popupMenuPaneTitle = "Edit Pop-up menu 'popupMenu1'";

const styleNames: Record<string, string> = {
    defaultStyle: "Default",
    inverseStyle: "Inverse",
    primaryStyle: "Primary",
    infoStyle: "Info",
    successStyle: "Success",
    warningStyle: "Warning",
    dangerStyle: "Danger"
};

/**
 * The Pop-up menu's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * PopupMenu.xml, and PopupMenu.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 * The two item lists are shown as tables.
 */
export function popupMenuTabs(
    props: PopupMenuContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<PopupMenuPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        onChange,
        editor: { getProperties: (values, properties) => getProperties(values, properties, "web"), check },
        editorValues: {
            menuTrigger: widgets(1),
            basicItems: props.basicItems.map(item => ({
                itemType: item.itemType,
                caption: item.caption?.value ?? "",
                visible: item.visible ? String(item.visible.value ?? "") : "",
                action: item.action ? {} : null,
                styleClass: item.styleClass
            })),
            customItems: props.customItems.map(item => ({
                content: widgets(1),
                visible: item.visible ? String(item.visible.value ?? "") : "",
                action: item.action ? {} : null
            }))
        }
    }).filter(tab => tab.groups.length > 0);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (property.key === "basicItems") {
                    return {
                        ...property,
                        staticText: undefined,
                        table: {
                            columns: ["Item type", "Caption", "Style", "On click action"],
                            rows: props.basicItems.map(item => [
                                item.itemType === "divider" ? "Divider" : "Button",
                                item.caption?.value ?? "",
                                item.itemType === "divider" ? "" : (styleNames[item.styleClass] ?? item.styleClass),
                                item.action ? "Call an action" : "Do nothing"
                            ])
                        }
                    };
                }
                if (property.key === "customItems") {
                    return {
                        ...property,
                        staticText: undefined,
                        table: {
                            columns: ["Content", "On click action"],
                            rows: props.customItems.map(item => [
                                "(widgets)",
                                item.action ? "Call an action" : "Do nothing"
                            ])
                        }
                    };
                }
                return property;
            })
        }))
    }));
}
