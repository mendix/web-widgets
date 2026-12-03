import { Properties, PropertyGroup } from "@mendix/pluggable-widgets-tools";
import { ColumnsPreviewType, DatagridPreviewProps } from "../../typings/DatagridProps";
import { getProperties } from "../Datagrid.editorConfig";

function columnGroups(): PropertyGroup[] {
    const group = (caption: string, keys: string[]): PropertyGroup => ({
        caption,
        properties: keys.map(key => ({ key, caption: key }))
    });
    return [
        group("General", [
            "showContentAs",
            "attribute",
            "content",
            "dynamicText",
            "exportValue",
            "exportType",
            "exportNumberFormat",
            "exportDateFormat",
            "header",
            "tooltip",
            "filter",
            "visible"
        ]),
        group("Column capabilities", ["sortable", "resizable", "draggable", "hidable", "allowEventPropagation"]),
        group("Appearance", ["width", "size", "minWidth", "minWidthLimit", "alignment", "columnClass", "wrapText"])
    ];
}

function defaultProperties(columnCount: number): Properties {
    return [
        {
            caption: "General",
            propertyGroups: [
                {
                    caption: "Columns",
                    properties: [
                        { key: "columnsFilterable", caption: "Filtering" },
                        {
                            key: "columns",
                            caption: "Columns",
                            objects: Array.from({ length: columnCount }, () => ({ properties: columnGroups() }))
                        }
                    ]
                }
            ]
        }
    ];
}

function column(overrides: Partial<ColumnsPreviewType>): ColumnsPreviewType {
    return {
        showContentAs: "attribute",
        attribute: "Name",
        content: { widgetCount: 0, renderer: () => null },
        dynamicText: "",
        exportValue: "",
        exportType: "default",
        exportNumberFormat: "",
        exportDateFormat: "",
        header: "Name",
        tooltip: "",
        filter: { widgetCount: 0, renderer: () => null },
        visible: "true",
        sortable: false,
        resizable: false,
        draggable: false,
        hidable: "no",
        allowEventPropagation: true,
        width: "autoFit",
        minWidth: "auto",
        minWidthLimit: 100,
        size: 1,
        alignment: "left",
        columnClass: "",
        wrapText: false,
        ...overrides
    };
}

function gridValues(
    columns: ColumnsPreviewType[],
    overrides: Partial<DatagridPreviewProps> = {}
): DatagridPreviewProps {
    return {
        columns,
        columnsFilterable: true,
        columnsSortable: true,
        columnsResizable: true,
        columnsDraggable: true,
        columnsHidable: true,
        pagination: "buttons",
        useCustomPagination: false,
        showEmptyPlaceholder: "none",
        configurationStorageType: "attribute",
        itemSelection: "None",
        itemSelectionMethod: "checkbox",
        ...overrides
    } as DatagridPreviewProps;
}

function visibleColumnKeys(properties: Properties): string[][] {
    const columns = properties[0].propertyGroups![0].properties!.find(prop => prop.key === "columns")!;
    return columns.objects!.map(object => object.properties.flatMap(group => group.properties!.map(p => p.key)));
}

describe("Datagrid getProperties, column properties", () => {
    it("shows the attribute properties for an attribute column when all column capabilities are on", () => {
        const values = gridValues([column({})]);

        expect(visibleColumnKeys(getProperties(values, defaultProperties(1)))).toEqual([
            [
                "showContentAs",
                "attribute",
                "exportType",
                "header",
                "tooltip",
                "filter",
                "visible",
                "sortable",
                "resizable",
                "draggable",
                "hidable",
                "width",
                "minWidth",
                "alignment",
                "columnClass",
                "wrapText"
            ]
        ]);
    });

    it("shows the custom content properties and hides disabled capabilities", () => {
        const values = gridValues(
            [column({ showContentAs: "customContent", width: "manual", minWidth: "manual", exportType: "number" })],
            {
                columnsFilterable: false,
                columnsSortable: false,
                columnsResizable: false,
                columnsDraggable: false,
                columnsHidable: false
            }
        );

        expect(visibleColumnKeys(getProperties(values, defaultProperties(1)))).toEqual([
            [
                "showContentAs",
                "content",
                "exportValue",
                "exportType",
                "exportNumberFormat",
                "header",
                "visible",
                "allowEventPropagation",
                "width",
                "size",
                "minWidth",
                "minWidthLimit",
                "alignment",
                "columnClass",
                "wrapText"
            ]
        ]);
    });

    it("hides the export type and formats for a dynamic text column", () => {
        const values = gridValues([column({ showContentAs: "dynamicText", exportType: "date" })]);

        expect(visibleColumnKeys(getProperties(values, defaultProperties(1)))).toEqual([
            [
                "showContentAs",
                "attribute",
                "dynamicText",
                "header",
                "tooltip",
                "filter",
                "visible",
                "sortable",
                "resizable",
                "draggable",
                "hidable",
                "width",
                "minWidth",
                "alignment",
                "columnClass",
                "wrapText"
            ]
        ]);
    });

    it("keeps the attribute of a non-attribute column only while the column is sortable or the grid filterable", () => {
        const values = gridValues(
            [
                column({ showContentAs: "dynamicText", sortable: true }),
                column({ showContentAs: "dynamicText", sortable: false })
            ],
            { columnsFilterable: false }
        );

        const [sortableColumn, plainColumn] = visibleColumnKeys(getProperties(values, defaultProperties(2)));

        expect(sortableColumn).toContain("attribute");
        expect(plainColumn).not.toContain("attribute");
    });

    it("shows the export format that matches each column's export type", () => {
        const values = gridValues([
            column({ exportType: "number" }),
            column({ exportType: "date" }),
            column({ exportType: "default" })
        ]);

        const exportKeys = visibleColumnKeys(getProperties(values, defaultProperties(3))).map(keys =>
            keys.filter(key => key.startsWith("export"))
        );

        expect(exportKeys).toEqual([
            ["exportType", "exportNumberFormat"],
            ["exportType", "exportDateFormat"],
            ["exportType"]
        ]);
    });

    it("leaves grid level properties in place", () => {
        const properties = getProperties(gridValues([column({})]), defaultProperties(1));

        expect(properties[0].propertyGroups![0].properties!.map(prop => prop.key)).toEqual([
            "columnsFilterable",
            "columns"
        ]);
    });
});
