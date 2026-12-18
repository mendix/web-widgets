import { ReactElement } from "react";
import Datagrid from "../../../src/Datagrid";
import type { DatagridContainerProps } from "../../../typings/DatagridProps";
import { employees } from "../../employees";
import { employeeColumns, useDatagrid, useSelection } from "../../useDatagrid";

const columns = (rowOf: Parameters<typeof employeeColumns>[0]): Array<ReturnType<typeof employeeColumns>["name"]> => {
    const { name, department, city, salary } = employeeColumns(rowOf);
    return [name, department, city, salary];
};

function Selectable({
    type,
    overrides
}: {
    type: "Single" | "Multi";
    overrides: Partial<DatagridContainerProps>;
}): ReactElement {
    const itemSelection = useSelection(type);
    const props = useDatagrid(employees, columns, { pageSize: 8, itemSelection, ...overrides });
    return <Datagrid {...props} />;
}

const Multiple = (): ReactElement => (
    <Selectable type="Multi" overrides={{ itemSelectionMethod: "checkbox", selectionCounterPosition: "bottom" }} />
);
const Single = (): ReactElement => <Selectable type="Single" overrides={{ itemSelectionMethod: "checkbox" }} />;
const ClickARow = (): ReactElement => (
    <Selectable type="Multi" overrides={{ itemSelectionMethod: "rowClick", itemSelectionMode: "toggle" }} />
);

export default {
    "Multiple, with checkboxes": Multiple,
    "Single, with a checkbox": Single,
    "Multiple, by clicking a row": ClickARow
};
