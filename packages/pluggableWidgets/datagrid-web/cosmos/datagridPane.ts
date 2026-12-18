import type { ComponentType, ReactNode } from "react";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/Datagrid.editorConfig";
import datagridXml from "../src/Datagrid.xml?raw";
import type {
    ColumnsPreviewType,
    ColumnsType,
    DatagridContainerProps,
    DatagridPreviewProps
} from "../typings/DatagridProps";

const definition = parseWidgetXml(datagridXml);

// What Studio Pro would show for the fixtures' mock data.
const summaries = {
    datasource: "[Database] Company.Employee",
    filtersPlaceholder: "(empty)",
    emptyPlaceholder: "(empty)"
};

export const datagridPaneTitle = "Edit Data grid 2 'dataGrid21'";

export type SelectionKind = "None" | "Single" | "Multi";

const noWidgets = { widgetCount: 0, renderer: (() => null) as ComponentType<{ children: ReactNode }> };

const attributeName = (column: ColumnsType): string => (column.attribute ? `Employee.${column.attribute.id}` : "");

// The column in the form the editorConfig gets it, which is what Studio Pro gives it.
const previewColumn = (column: ColumnsType): ColumnsPreviewType => ({
    showContentAs: column.showContentAs,
    attribute: attributeName(column),
    content: noWidgets,
    dynamicText: "",
    exportValue: "",
    exportType: column.exportType,
    exportNumberFormat: "",
    exportDateFormat: "",
    header: column.header?.value ?? "",
    tooltip: "",
    filter: noWidgets,
    visible: "true",
    sortable: column.sortable,
    resizable: column.resizable,
    draggable: column.draggable,
    hidable: column.hidable,
    allowEventPropagation: column.allowEventPropagation,
    width: column.width,
    size: column.size,
    minWidth: column.minWidth,
    minWidthLimit: column.minWidthLimit,
    alignment: column.alignment,
    columnClass: "",
    wrapText: column.wrapText
});

const widthCaption = (column: ColumnsType): string =>
    column.width === "autoFill"
        ? "Auto-fill"
        : column.width === "autoFit"
          ? "Auto-fit content"
          : `Manual (${column.size})`;

const contentCaption = (column: ColumnsType): string =>
    column.showContentAs === "attribute"
        ? attributeName(column) || "[No attribute selected]"
        : column.showContentAs === "dynamicText"
          ? "(text template)"
          : "Custom content";

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * The Data grid's Studio Pro tabs with the values of these props. The tabs, groups and properties come from
 * Datagrid.xml, and Datagrid.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function datagridTabs(
    props: DatagridContainerProps,
    selection: SelectionKind,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<DatagridPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries,
        onChange,
        editor: { getProperties, check },
        editorValues: {
            columns: props.columns.map(previewColumn),
            itemSelection: selection,
            onClick: null
        }
    });
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (property.key === "columns") {
                    return {
                        ...property,
                        staticText: undefined,
                        table: {
                            columns: ["Caption", "Content", "Width", "Alignment"],
                            rows: props.columns.map(column => [
                                column.header?.value ?? "[Empty caption]",
                                contentCaption(column),
                                widthCaption(column),
                                capitalize(column.alignment)
                            ])
                        }
                    };
                }
                if (property.key === "itemSelection" && onChange) {
                    return {
                        ...choiceProperty<SelectionKind>(
                            "itemSelection",
                            property.caption,
                            selection,
                            [
                                ["None", "None"],
                                ["Single", "Single"],
                                ["Multi", "Multi"]
                            ],
                            next => onChange("itemSelection", next)
                        ),
                        description: property.description
                    };
                }
                return property;
            })
        }))
    }));
}
