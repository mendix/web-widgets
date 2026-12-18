import type { TreeSettings } from "./useTreeNode";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/TreeNode.editorConfig";
import treeNodeXml from "../src/TreeNode.xml?raw";
import type { TreeNodePreviewProps } from "../typings/TreeNodeProps";

const definition = parseWidgetXml(treeNodeXml);

export const treeNodePaneTitle = "Edit Tree node 'treeNode1'";

export interface PaneSettings extends TreeSettings {
    /** "Parent association" set: one widget builds the whole tree. Otherwise the levels are nested by hand. */
    parentAssociation: boolean;
}

const noWidgets = { widgetCount: 0, renderer: () => null };

/**
 * The Tree node's Studio Pro tabs with the values of these settings. The tabs and properties come from TreeNode.xml,
 * and TreeNode.editorConfig hides them and reports problems, as it does in Studio Pro.
 */
export function treeNodeTabs(
    settings: PaneSettings,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const values = {
        advancedMode: true,
        headerType: settings.headerType,
        openNodeOn: settings.openNodeOn,
        startExpanded: settings.startExpanded,
        animate: settings.animate,
        showIcon: settings.showIcon,
        animateIcon: settings.animateIcon
    };
    const tabs = tabsFromDefinition<TreeNodePreviewProps>(definition, values, {
        summaries: {
            datasource: "Category",
            parentAssociation: settings.parentAssociation ? "Category_Parent" : "(none)",
            headerContent: "(widgets)",
            headerCaption: "{Title}",
            hasChildren: "$currentObject/Children > 0",
            children: "(widgets)",
            expandedIcon: "(default)",
            collapsedIcon: "(default)",
            noDataMessage: "No data available"
        },
        onChange,
        editor: { getProperties: (preview, defaults) => getProperties(preview, defaults, "desktop"), check },
        editorValues: {
            datasource: {},
            parentAssociation: settings.parentAssociation ? "Category_Parent" : "",
            hasChildren: "$currentObject/Children > 0",
            headerContent: noWidgets,
            children: noWidgets
        } as unknown as Partial<TreeNodePreviewProps>
    });
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (!onChange) {
                    return property;
                }
                if (property.key === "parentAssociation") {
                    return {
                        ...choiceProperty<"none" | "parent">(
                            "parentAssociation",
                            property.caption,
                            settings.parentAssociation ? "parent" : "none",
                            [
                                ["none", "(none), nest the levels by hand"],
                                ["parent", "Category_Parent"]
                            ],
                            next => onChange("parentAssociation", next === "parent")
                        ),
                        description: property.description
                    };
                }
                return property;
            })
        }))
    }));
}
