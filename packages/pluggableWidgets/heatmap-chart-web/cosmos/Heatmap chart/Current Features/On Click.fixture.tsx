import { ReactElement } from "react";
import { ActionLog, chartProps, Demo, describe, tickets, ticketsWithGap, useActionLog } from "../../heatmap";

function Clicks({ hint, gap }: { hint: string; gap?: boolean }): ReactElement {
    const [log, add] = useActionLog();
    return (
        <Demo
            hint={hint}
            props={() =>
                chartProps(gap ? ticketsWithGap : tickets, {
                    sorted: true,
                    onClick: row => add(`On click ran for: ${describe(row)}`)
                })
            }
        >
            <ActionLog log={log} />
        </Demo>
    );
}

export default {
    "One object per cell": () => (
        <Clicks hint="Click a cell: the on click action runs once, for the object the cell was drawn from. The action gets that object." />
    ),
    "Empty cell": () => (
        <Clicks
            gap
            hint="Mobile has no object for Thursday. Click that empty cell: no action runs, because there is no object."
        />
    )
};
