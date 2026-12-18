import { ValueStatus } from "mendix";
import { ReactElement } from "react";
import Datagrid from "../../../src/Datagrid";
import type { LoadingTypeEnum } from "../../../typings/DatagridProps";
import { employees } from "../../employees";
import { employeeColumns, useDatagrid } from "../../useDatagrid";

const columns = (rowOf: Parameters<typeof employeeColumns>[0]): Array<ReturnType<typeof employeeColumns>["name"]> => {
    const { name, department, city, salary } = employeeColumns(rowOf);
    return [name, department, city, salary];
};

function NoItems(): ReactElement {
    const props = useDatagrid([], columns, {
        showEmptyPlaceholder: "custom",
        emptyPlaceholder: <p>No employees yet. Add the first one with the New button.</p>
    });
    return <Datagrid {...props} />;
}

function Loading({ loadingType }: { loadingType: LoadingTypeEnum }): ReactElement {
    return <Datagrid {...useDatagrid(employees, columns, { loadingType }, ValueStatus.Loading)} />;
}

export default {
    "No items": NoItems,
    "Loading, spinner": () => <Loading loadingType="spinner" />,
    "Loading, skeleton": () => <Loading loadingType="skeleton" />
};
