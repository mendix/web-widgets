import { Big } from "big.js";
import {
    ActionValue,
    DynamicValue,
    EditableValue,
    ListAttributeValue,
    ListReferenceValue,
    ListValue,
    ObjectItem
} from "mendix";
import { FilterCondition } from "mendix/filters";
import { ReactElement, useEffect, useMemo, useState } from "react";
import { ValueHarness } from "../src/ValueHarness";
import { ValueHarnessContainerProps } from "../typings/ValueHarnessProps";

interface Row {
    id: string;
    name: string;
    amount: Big;
    date: Date;
    status: string;
    category: string;
}

interface ListState {
    filter?: FilterCondition;
    sortOrder: ListValue["sortOrder"];
    offset: number;
    limit: number;
}

export const categories = [
    { id: "obj_cat1", name: "Books" },
    { id: "obj_cat2", name: "Music" }
];

const rows: Row[] = [
    {
        id: "obj_1",
        name: "Item 1",
        amount: new Big(10),
        date: new Date("2026-01-01T00:00:00Z"),
        status: "active",
        category: "obj_cat1"
    },
    {
        id: "obj_2",
        name: "Item 2",
        amount: new Big(20),
        date: new Date("2026-02-01T00:00:00Z"),
        status: "inactive",
        category: "obj_cat2"
    },
    {
        id: "obj_3",
        name: "Item 3",
        amount: new Big(30),
        date: new Date("2026-03-01T00:00:00Z"),
        status: "active",
        category: "obj_cat1"
    }
];

const textFormatter = {
    format: (v?: string) => v ?? "",
    parse: (v: string) => ({ valid: true, value: v })
};

const decimalFormatter = {
    format: (v?: Big) => (v ? v.toString() : ""),
    parse: (v: string) => (v === "" ? { valid: true, value: undefined } : { valid: true, value: new Big(v) })
};

/**
 * Stands in for the Mendix client: keeps the values, and after every change renders the widget with a new props
 * object, as the client does. It applies no filtering or sorting to the rows.
 */
export class FakeRuntime {
    string: string | undefined = "hello";
    decimal: Big | undefined = new Big("1.5");
    enum: string | undefined = "active";
    expression = "expr 1";
    canExecute = true;
    executed = 0;
    setValueCalls: Array<[string, unknown]> = [];
    list: ListState = { sortOrder: [], offset: 0, limit: Infinity };
    options: ListState = { sortOrder: [], offset: 0, limit: Infinity };
    private listeners = new Set<() => void>();

    constructor(private readonly overrides: Partial<ValueHarnessContainerProps> = {}) {}

    update(patch: Partial<FakeRuntime>): void {
        Object.assign(this, patch);
        this.listeners.forEach(fn => fn());
    }

    subscribe(fn: () => void): () => void {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    props(): ValueHarnessContainerProps {
        return {
            name: "valueHarness1",
            class: "",
            harnessName: "value",
            showValues: true,
            filterSavesToAttributes: false,
            stringAttr: this.editable("string", textFormatter),
            decimalAttr: this.editable("decimal", decimalFormatter),
            enumAttr: { ...this.editable("enum", textFormatter), universe: ["active", "inactive"] },
            expression: { status: "available", value: this.expression } as DynamicValue<string>,
            action: {
                canExecute: this.canExecute,
                isExecuting: false,
                execute: () => this.update({ executed: this.executed + 1 })
            } as unknown as ActionValue,
            items: this.listValue("list", rows),
            nameAttr: listAttr("attr_name", "String", (r: Row) => r.name),
            amountAttr: listAttr("attr_amount", "Decimal", (r: Row) => r.amount),
            dateAttr: listAttr("attr_date", "DateTime", (r: Row) => r.date),
            statusAttr: { ...listAttr("attr_status", "Enum", (r: Row) => r.status), universe: ["active", "inactive"] },
            categoryRef: {
                type: "Reference",
                id: "assoc_category",
                filterable: true,
                get: (item: ObjectItem) => ({
                    status: "available",
                    value: { id: rows.find(r => r.id === item.id)?.category }
                })
            } as unknown as ListReferenceValue,
            categoryOptions: this.listValue("options", categories),
            categoryCaption: listAttr<{ id: string; name: string }, string>(
                "attr_category_name",
                "String",
                c => c.name
            ),
            ...this.overrides
        };
    }

    private editable<K extends "string" | "decimal" | "enum">(
        key: K,
        formatter: { format(v?: any): string; parse(v: string): { valid: boolean; value: any } }
    ): EditableValue<any> {
        const value = this[key];
        return {
            status: "available",
            value,
            displayValue: formatter.format(value),
            readOnly: false,
            validation: undefined,
            formatter,
            isList: false,
            setValidator: () => undefined,
            setFormatter: () => undefined,
            setValue: (v: unknown) => {
                this.setValueCalls.push([key, v instanceof Big ? v.toString() : v]);
                this.update({ [key]: v } as Partial<FakeRuntime>);
            },
            setTextValue: (text: string) => this.update({ [key]: formatter.parse(text).value } as Partial<FakeRuntime>)
        } as unknown as EditableValue<any>;
    }

    private listValue(key: "list" | "options", items: Array<{ id: string }>): ListValue {
        const state = this[key];
        const set = (patch: Partial<ListState>): void => this.update({ [key]: { ...this[key], ...patch } });
        return {
            status: "available",
            offset: state.offset,
            limit: state.limit,
            items: items.map(({ id }) => ({ id }) as ObjectItem),
            hasMoreItems: false,
            totalCount: undefined,
            filter: state.filter,
            sortOrder: state.sortOrder,
            setFilter: (filter?: FilterCondition) => set({ filter }),
            setSortOrder: (sortOrder?: ListValue["sortOrder"]) => set({ sortOrder: sortOrder ?? [] }),
            setOffset: (offset: number) => set({ offset }),
            setLimit: (limit?: number) => set({ limit: limit ?? Infinity }),
            requestTotalCount: () => undefined,
            reload: () => set({})
        } as unknown as ListValue;
    }
}

function listAttr<R extends { id: string }, T>(id: string, type: string, get: (row: R) => T): ListAttributeValue<any> {
    const all: Array<{ id: string }> = [...rows, ...categories];
    return {
        id,
        type,
        sortable: true,
        filterable: true,
        isList: false,
        formatter: { format: (v: unknown) => String(v ?? ""), parse: (v: string) => ({ valid: true, value: v }) },
        get: (item: ObjectItem) => {
            const value = get(all.find(r => r.id === item.id) as R);
            return { status: "available", value, displayValue: String(value), readOnly: true };
        }
    } as unknown as ListAttributeValue<any>;
}

export function Host({ runtime }: { runtime: FakeRuntime }): ReactElement {
    const [version, setVersion] = useState(0);
    useEffect(() => runtime.subscribe(() => setVersion(v => v + 1)), [runtime]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new props object per runtime change, as in Mendix
    const props = useMemo(() => runtime.props(), [runtime, version]);
    return <ValueHarness {...props} />;
}
