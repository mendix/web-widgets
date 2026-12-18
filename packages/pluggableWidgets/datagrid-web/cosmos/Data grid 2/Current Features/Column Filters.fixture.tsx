import { ReactElement } from "react";
import DatagridDateFilter from "../../../../datagrid-date-filter-web/src/DatagridDateFilter";
import DatagridDropdownFilter from "../../../../datagrid-dropdown-filter-web/src/DatagridDropdownFilter";
import DatagridNumberFilter from "../../../../datagrid-number-filter-web/src/DatagridNumberFilter";
import DatagridTextFilter from "../../../../datagrid-text-filter-web/src/DatagridTextFilter";
import Datagrid from "../../../src/Datagrid";
import { employees } from "../../employees";
import { employeeColumns, useDatagrid } from "../../useDatagrid";

// Each filter widget sits in its column's Filter placeholder and takes the column's attribute from the grid.
const filters = {
    name: (
        <DatagridTextFilter
            name="nameFilter"
            class=""
            attrChoice="auto"
            attributes={[]}
            defaultFilter="contains"
            adjustable
            delay={300}
        />
    ),
    department: (
        <DatagridDropdownFilter
            name="departmentFilter"
            class=""
            attrChoice="auto"
            baseType="attr"
            attr={undefined as never}
            auto
            filterOptions={[]}
            refEntity={undefined as never}
            refCaptionSource="attr"
            fetchOptionsLazy={false}
            filterable={false}
            multiSelect
            clearable
            selectedItemsStyle="text"
            selectionMethod="checkbox"
        />
    ),
    salary: (
        <DatagridNumberFilter
            name="salaryFilter"
            class=""
            attrChoice="auto"
            attributes={[]}
            defaultFilter="greaterEqual"
            adjustable
            delay={300}
        />
    ),
    joined: (
        <DatagridDateFilter
            name="joinedFilter"
            class=""
            attrChoice="auto"
            attributes={[]}
            defaultFilter="greater"
            adjustable
        />
    )
};

const columns = (
    rowOf: Parameters<typeof employeeColumns>[0]
): Array<ReturnType<typeof employeeColumns>[keyof ReturnType<typeof employeeColumns>]> => {
    const { name, department, salary, joined, city } = employeeColumns(rowOf, filters);
    return [name, department, city, salary, joined];
};

export default function ColumnFilters(): ReactElement {
    const props = useDatagrid(employees, columns, { columnsFilterable: true });
    return (
        <>
            <p className="proto-idea">
                <strong>Column filters.</strong> A filter widget in a column&apos;s Filter placeholder filters the grid
                by that column&apos;s attribute: text, a list of values, a number or a date.
            </p>
            <Datagrid {...props} />
        </>
    );
}
