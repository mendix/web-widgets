import { ReactElement } from "react";
import {
    ActionLog,
    Demo,
    describe,
    dynamicSeries,
    sales,
    salesOf,
    staticSeries,
    useActionLog
} from "../../columnChart";

function Clicks({ hint, kind }: { hint: string; kind: "objects" | "sums" | "dynamic" }): ReactElement {
    const [log, add] = useActionLog();
    const onClick = (row: Parameters<typeof describe>[0]): void => add(`On click ran for: ${describe(row)}`);
    return (
        <Demo
            hint={hint}
            series={() =>
                kind === "dynamic"
                    ? [dynamicSeries(sales, { groupBy: "year", aggregation: "none", onClick })]
                    : [
                          staticSeries(
                              kind === "sums" ? "2026" : "2026 North",
                              kind === "sums" ? salesOf("2026") : salesOf("2026").filter(row => row.region === "North"),
                              { aggregation: kind === "sums" ? "sum" : "none", onClick }
                          )
                      ]
            }
            patch={{ showLegend: kind === "dynamic" }}
        >
            <ActionLog log={log} />
        </Demo>
    );
}

export default {
    "One object per column": () => (
        <Clicks
            kind="objects"
            hint="Click a column: the on click action runs once, for the object the column was drawn from. The action gets that object."
        />
    ),
    "Columns that add up objects": () => (
        <Clicks
            kind="sums"
            hint="When a column adds up several objects (here the two regions of a product), the action still runs once, with one of those objects."
        />
    ),
    "Dynamic series": () => (
        <Clicks
            kind="dynamic"
            hint="The same for a dynamic series: the action of the series setting runs for the object behind the column you click."
        />
    )
};
