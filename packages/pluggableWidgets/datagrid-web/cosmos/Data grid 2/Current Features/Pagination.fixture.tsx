import { ReactElement } from "react";
import { useFixtureInput, useFixtureSelect } from "@mendix/component-tests/cosmos";
import Datagrid from "../../../src/Datagrid";
import type { PagingPositionEnum } from "../../../typings/DatagridProps";
import { employees } from "../../employees";
import { employeeColumns, useDatagrid } from "../../useDatagrid";

const columns = (rowOf: Parameters<typeof employeeColumns>[0]): Array<ReturnType<typeof employeeColumns>["name"]> => {
    const { name, department, city, salary } = employeeColumns(rowOf);
    return [name, department, city, salary];
};

function Buttons(): ReactElement {
    const [pageSize] = useFixtureInput("page size", 8);
    const [pagingPosition] = useFixtureSelect<PagingPositionEnum>("paging position", {
        options: ["bottom", "top", "both"]
    });
    const [showNumberOfRows] = useFixtureInput("show number of rows", true);
    const props = useDatagrid(employees, columns, {
        pageSize,
        pagination: "buttons",
        pagingPosition,
        showNumberOfRows,
        showPagingButtons: "always"
    });
    return <Datagrid {...props} />;
}

function VirtualScrolling(): ReactElement {
    const [pageSize] = useFixtureInput("page size", 8);
    return <Datagrid {...useDatagrid(employees, columns, { pageSize, pagination: "virtualScrolling" })} />;
}

function LoadMore(): ReactElement {
    const [pageSize] = useFixtureInput("page size", 8);
    return <Datagrid {...useDatagrid(employees, columns, { pageSize, pagination: "loadMore" })} />;
}

export default { Buttons, "Virtual scrolling": VirtualScrolling, "Load more": LoadMore };
