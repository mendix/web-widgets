import { Big } from "big.js";
import { EditableValue, ListAttributeValue, ListValue, ObjectItem, ValueStatus } from "mendix";
import { ReactElement, ReactNode, useCallback, useMemo, useState } from "react";
import { useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import { dynamic, EditableValueBuilder, ListAttributeValueBuilder, listWidget } from "@mendix/widget-plugin-test-utils";
import { departments, Employee, fields } from "./employees";
import { mockContainerProps } from "../src/__tests__/test-utils";
import type { ColumnsType, DatagridContainerProps } from "../typings/DatagridProps";

type AttributeType = "String" | "Decimal" | "DateTime" | "Enum";

const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric" });

type Parsed<T> = { valid: true; value: T | undefined } | { valid: false };

// The Mendix client parses what a person typed the way each attribute type reads it.
const parsers = {
    String: (text: string): Parsed<string> => ({ valid: true, value: text }),
    Enum: (text: string): Parsed<string> => ({ valid: true, value: text }),
    Decimal: (text: string): Parsed<Big> => {
        if (text.trim() === "") {
            return { valid: true, value: undefined };
        }
        try {
            return { valid: true, value: new Big(text) };
        } catch {
            return { valid: false };
        }
    },
    DateTime: (text: string): Parsed<Date> => {
        const value = new Date(text);
        return text.trim() === ""
            ? { valid: true, value: undefined }
            : Number.isNaN(+value)
              ? { valid: false }
              : { valid: true, value };
    }
};

/** What Mendix gives a column for one attribute: it reads and formats the value of an item, and can sort and filter. */
function attributeOf<T extends string | Big | Date>(
    id: keyof typeof fields,
    type: AttributeType,
    read: (employee: Employee) => T,
    rowOf: (item: ObjectItem) => Employee,
    format: (value: T) => string = value => String(value),
    universe?: T[]
): ListAttributeValue<T> {
    const formatter = {
        format: (value?: T) => (value === undefined || value === null ? "" : format(value)),
        parse: parsers[type]
    } as unknown as EditableValue<T>["formatter"];
    const builder = new ListAttributeValueBuilder<T>().withId(id).withType(type);
    const attribute = (universe ? builder.withUniverse(universe) : builder).build();
    attribute.formatter = formatter as ListAttributeValue<T>["formatter"];
    // The Mendix client marks single attributes this way; the column's filter store looks for it.
    Object.assign(attribute, { isList: false });
    attribute.get = item =>
        new EditableValueBuilder<T>()
            .withFormatter(formatter)
            .withValue(read(rowOf(item)))
            .isReadOnly()
            .build();
    return attribute;
}

export interface EmployeeColumns {
    name: ColumnsType;
    department: ColumnsType;
    city: ColumnsType;
    salary: ColumnsType;
    joined: ColumnsType;
    status: ColumnsType;
}

/** A column with the defaults of Datagrid.xml. */
export function column(header: string, patch: Partial<ColumnsType>): ColumnsType {
    return {
        showContentAs: "attribute",
        exportType: "default",
        header: dynamic.available(header),
        visible: dynamic.available(true),
        sortable: true,
        resizable: true,
        draggable: true,
        hidable: "yes",
        allowEventPropagation: true,
        width: "autoFill",
        size: 1,
        minWidth: "auto",
        minWidthLimit: 100,
        alignment: "left",
        wrapText: false,
        ...patch
    };
}

const badge = (status: Employee["status"]): ReactElement => (
    <span className={`proto-status proto-status-${status.replace(" ", "-").toLowerCase()}`}>{status}</span>
);

/** The columns of the fixtures: the ones a Mendix developer reaches for first. Each is built once per data source. */
export function employeeColumns(
    rowOf: (item: ObjectItem) => Employee,
    filters: Partial<Record<keyof EmployeeColumns, ReactNode>> = {}
): EmployeeColumns {
    return {
        name: column("Name", {
            attribute: attributeOf("name", "String", e => e.name, rowOf),
            filter: filters.name
        }),
        department: column("Department", {
            attribute: attributeOf("department", "Enum", e => e.department, rowOf, String, departments),
            filter: filters.department
        }),
        city: column("City", { attribute: attributeOf("city", "String", e => e.city, rowOf), filter: filters.city }),
        salary: column("Salary", {
            attribute: attributeOf(
                "salary",
                "Decimal",
                e => new Big(e.salary),
                rowOf,
                value => euro.format(+value)
            ),
            alignment: "right",
            filter: filters.salary
        }),
        joined: column("Joined", {
            attribute: attributeOf(
                "joined",
                "DateTime",
                e => e.joined,
                rowOf,
                value => date.format(value)
            ),
            filter: filters.joined
        }),
        status: column("Status", {
            showContentAs: "customContent",
            content: listWidget(item => badge(rowOf(item).status)),
            sortable: false,
            allowEventPropagation: true
        })
    };
}

type Build = (rowOf: (item: ObjectItem) => Employee) => ColumnsType[];

/**
 * Props for Datagrid over these rows, with the defaults of Datagrid.xml. `columns` get the employee that a row
 * stands for, so they read from the rows the data source holds now.
 */
export function useDatagrid(
    rows: Employee[],
    columns: Build,
    overrides: Partial<DatagridContainerProps> = {},
    status: ListValue["status"] = ValueStatus.Available
): DatagridContainerProps {
    const { datasource, rowOf } = useInMemoryDatasource(rows, { key: e => e.id, fields, status });
    const built = useMemo(() => columns(rowOf), [columns, rowOf]);
    return mockContainerProps({
        datasource,
        columns: built,
        pageSize: 10,
        showPagingButtons: "always",
        showNumberOfRows: true,
        loadMoreButtonCaption: dynamic.available("Load More"),
        ...overrides
    });
}

/** A selection the widget can change, as the Mendix client gives it: a new object for each change. */
export function useSelection(type: "None" | "Single" | "Multi"): DatagridContainerProps["itemSelection"] {
    const [selected, setSelected] = useState<ObjectItem[]>([]);
    const setKeepSelection = useCallback(() => undefined, []);
    return useMemo(() => {
        if (type === "None") {
            return undefined;
        }
        if (type === "Multi") {
            return { type, selection: selected, setSelection: setSelected, setKeepSelection };
        }
        return {
            type,
            selection: selected[0],
            setSelection: item => setSelected(item ? [item] : []),
            setKeepSelection
        };
    }, [type, selected, setKeepSelection]);
}
