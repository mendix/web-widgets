import { ReactElement } from "react";
import Datagrid from "../../../src/Datagrid";
import { employees } from "../../employees";
import { employeeColumns, useDatagrid } from "../../useDatagrid";

const columns = (
    rowOf: Parameters<typeof employeeColumns>[0]
): Array<ReturnType<typeof employeeColumns>[keyof ReturnType<typeof employeeColumns>]> => {
    const { name, department, city, salary, joined } = employeeColumns(rowOf);
    return [name, department, city, salary, joined];
};

export default function Sorting(): ReactElement {
    const props = useDatagrid(employees, columns);
    return (
        <>
            <p className="proto-idea">
                <strong>Sorting.</strong> Click a column header to sort by it, and again to reverse the order. Columns
                sort when the developer turns on “Can sort” for them and they show an attribute.
            </p>
            <Datagrid {...props} />
        </>
    );
}
