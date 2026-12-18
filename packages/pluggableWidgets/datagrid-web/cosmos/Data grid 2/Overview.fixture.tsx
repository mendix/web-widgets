import { ReactElement, useMemo, useState } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import Datagrid from "../../src/Datagrid";
import type { DatagridContainerProps } from "../../typings/DatagridProps";
import { datagridPaneTitle, datagridTabs, SelectionKind } from "../datagridPane";
import { employees } from "../employees";
import { employeeColumns, useDatagrid, useSelection } from "../useDatagrid";

type Settings = Partial<DatagridContainerProps>;

const columns = (rowOf: Parameters<typeof employeeColumns>[0]): DatagridContainerProps["columns"] => {
    const { name, department, city, salary, status } = employeeColumns(rowOf);
    return [name, department, city, salary, status];
};

export default function Overview(): ReactElement {
    const [count] = useFixtureInput("rows", employees.length);
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({ pageSize: 8, itemSelectionMethod: "checkbox" });
    const [applied, setApplied] = useState(settings);
    const [selection, setSelection] = useState<SelectionKind>("None");
    const rows = useMemo(() => employees.slice(0, Math.max(0, count)), [count]);
    const itemSelection = useSelection(selection);
    const props = useDatagrid(rows, columns, { ...applied, itemSelection });
    const tabs = datagridTabs({ ...props, ...settings }, selection, (key, value) => {
        if (key === "itemSelection") {
            setSelection(value as SelectionKind);
            return;
        }
        const next = { ...settings, [key]: value };
        setSettings(next);
        if (errorsIn(datagridTabs({ ...props, ...next }, selection)).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={datagridPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What Data grid 2 is for.</strong> It shows a list of objects as a table, one row per object and
                one column per attribute. A Mendix developer connects it to a data source and picks the columns, and the
                widget handles paging, sorting, filtering, selection and the personalization that end users do
                themselves: resizing, reordering and hiding columns. It suits data that people read, compare and act on.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Datagrid key={JSON.stringify({ ...applied, selection })} {...props} />
        </StudioPro>
    );
}
