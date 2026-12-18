import { ReactElement, useState } from "react";
import { useFixtureSelect } from "@mendix/component-tests/cosmos";
import Datagrid from "../../../src/Datagrid";
import type { OnClickTriggerEnum } from "../../../typings/DatagridProps";
import { employees } from "../../employees";
import { employeeColumns, useDatagrid } from "../../useDatagrid";

const columns = (rowOf: Parameters<typeof employeeColumns>[0]): Array<ReturnType<typeof employeeColumns>["name"]> => {
    const { name, department, city, salary } = employeeColumns(rowOf);
    return [name, department, city, salary];
};

export default function RowClick(): ReactElement {
    const [onClickTrigger] = useFixtureSelect<OnClickTriggerEnum>("on click trigger", {
        options: ["single", "double"]
    });
    const [clicked, setClicked] = useState<string>();
    const props = useDatagrid(employees, columns, { pageSize: 8, onClickTrigger });
    props.onClick = {
        get: item => ({
            canExecute: true,
            isExecuting: false,
            execute: () => setClicked(employees.find(e => `obj_${e.id}` === item.id)?.name)
        })
    };
    return (
        <>
            <p className="proto-idea">
                <strong>Row click.</strong> A row runs the action the developer chose (a microflow, opening a page…) for
                that row. {clicked ? `Last action: opened ${clicked}.` : "Click a row to see its action run."}
            </p>
            <Datagrid {...props} />
        </>
    );
}
