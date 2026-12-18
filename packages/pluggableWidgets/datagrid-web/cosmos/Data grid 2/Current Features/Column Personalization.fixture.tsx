import { ReactElement } from "react";
import Datagrid from "../../../src/Datagrid";
import { employees } from "../../employees";
import { employeeColumns, useDatagrid } from "../../useDatagrid";

const columns = (rowOf: Parameters<typeof employeeColumns>[0]): Array<ReturnType<typeof employeeColumns>["name"]> => {
    const { name, department, city, salary, joined } = employeeColumns(rowOf);
    // City starts hidden: “Can hide” is “Yes, hidden by default”.
    return [name, department, { ...city, hidable: "hidden" }, salary, joined];
};

export default function ColumnPersonalization(): ReactElement {
    const props = useDatagrid(employees, columns, {
        columnsResizable: true,
        columnsDraggable: true,
        columnsHidable: true
    });
    return (
        <>
            <p className="proto-idea">
                <strong>Personalization.</strong> People make the grid their own: drag the edge of a header to resize a
                column, drag a header to move it, and use the column selector at the end of the header to hide or show
                columns. City starts hidden.
            </p>
            <Datagrid {...props} />
        </>
    );
}
