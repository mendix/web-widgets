import type { ActionValue, EditableValue, ObjectItem } from "mendix";
import { ReactElement, useCallback, useMemo, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { Employee, employees } from "../../datagrid-web/cosmos/employees";
import { employeeColumns, useDatagrid } from "../../datagrid-web/cosmos/useDatagrid";
import Datagrid from "../../datagrid-web/src/Datagrid";
import DatagridTextFilter from "../src/DatagridTextFilter";
import type { DatagridTextFilterContainerProps } from "../typings/DatagridTextFilterProps";

/** The defaults of DatagridTextFilter.xml. */
export const textFilterDefaults: DatagridTextFilterContainerProps = {
    name: "textFilter1",
    class: "",
    attrChoice: "auto",
    attributes: [],
    defaultFilter: "contains",
    adjustable: true,
    delay: 500
};

export const textFilterTexts = [
    "defaultValue",
    "placeholder",
    "screenReaderButtonCaption",
    "screenReaderInputCaption"
] as const;

/** What the pane keeps: text properties as plain strings, the rest as the widget takes them. */
export type TextFilterSettings = Partial<
    Omit<DatagridTextFilterContainerProps, (typeof textFilterTexts)[number] | "valueAttribute" | "onChange">
> &
    Partial<Record<(typeof textFilterTexts)[number], string>>;

/** Props for the widget from the settings: Mendix gives text properties as dynamic values. */
export function textFilterProps(
    settings: TextFilterSettings,
    extra: Partial<DatagridTextFilterContainerProps> = {}
): DatagridTextFilterContainerProps {
    const texts = Object.fromEntries(
        textFilterTexts.flatMap(key => {
            const text = (settings as Record<string, string | undefined>)[key];
            return text ? [[key, dynamic.available(text)]] : [];
        })
    );
    const plain = Object.fromEntries(
        Object.entries(settings).filter(([key]) => !(textFilterTexts as readonly string[]).includes(key))
    );
    return { ...textFilterDefaults, ...plain, ...texts, ...extra };
}

export function textFilter(
    settings: TextFilterSettings = {},
    extra: Partial<DatagridTextFilterContainerProps> = {}
): ReactElement {
    return <DatagridTextFilter {...textFilterProps(settings, extra)} />;
}

/** A Data grid 2 over the sample employees whose Name column holds the filter, as a developer places it. */
export function FilterGrid({
    filter,
    rows = employees,
    pageSize = 8
}: {
    filter: ReactElement;
    rows?: Employee[];
    pageSize?: number;
}): ReactElement {
    const columns = useCallback(
        (rowOf: (item: ObjectItem) => Employee) => {
            const { name, department, city, salary } = employeeColumns(rowOf, { name: filter });
            return [name, department, city, salary];
        },
        [filter]
    );
    const props = useDatagrid(rows, columns, { columnsFilterable: true, pageSize });
    return <Datagrid {...props} />;
}

/** An action that writes a line to the log instead of running a microflow. */
export function loggedAction(log: (line: string) => void): ActionValue {
    return { canExecute: true, isExecuting: false, execute: () => log("On change ran") } as ActionValue;
}

/** The attribute that stores the last value: a new object for each change, as the Mendix client gives it. */
export function useSavedAttribute(): { attribute: EditableValue<string>; saved: string } {
    const [saved, setSaved] = useState("");
    const attribute = useMemo(() => {
        const built = new EditableValueBuilder<string>().withValue(saved).build();
        return Object.assign(built, { setValue: (next?: string) => setSaved(next ?? "") });
    }, [saved]);
    return { attribute, saved };
}
