import { ReactElement } from "react";
import {
    ActionLog,
    Demo,
    describe,
    dynamicLine,
    orders,
    staticLine,
    useActionLog,
    visits,
    visitsOf
} from "../../timeSeries";

function Clicks({ hint, kind }: { hint: string; kind: "objects" | "sums" | "dynamic" }): ReactElement {
    const [log, add] = useActionLog();
    const onClick = (row: Parameters<typeof describe>[0]): void => add(`On click ran for: ${describe(row)}`);
    return (
        <Demo
            hint={hint}
            lines={() =>
                kind === "dynamic"
                    ? [dynamicLine(visits.slice(0, 20), { onClick, lineStyle: "lineWithMarkers" })]
                    : kind === "sums"
                      ? [staticLine("Orders", orders, { aggregation: "sum", onClick, lineStyle: "lineWithMarkers" })]
                      : [staticLine("Web", visitsOf("Web", 15), { onClick, lineStyle: "lineWithMarkers" })]
            }
            patch={{ showLegend: kind === "dynamic", showRangeSlider: false }}
        >
            <ActionLog log={log} />
        </Demo>
    );
}

export default {
    "One object per point": () => (
        <Clicks
            kind="objects"
            hint="Click a point: the on click action runs once, for the object the point was drawn from."
        />
    ),
    "Points that add up objects": () => (
        <Clicks
            kind="sums"
            hint="When a point adds up several objects (here the orders of a day), the action runs once, with one of those objects."
        />
    ),
    "Dynamic series": () => (
        <Clicks
            kind="dynamic"
            hint="The same for a dynamic series: the action of the series setting runs for the object behind the point you click."
        />
    )
};
