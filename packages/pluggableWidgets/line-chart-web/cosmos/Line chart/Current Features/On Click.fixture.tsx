import { ReactElement } from "react";
import {
    ActionLog,
    Demo,
    describe,
    dynamicLine,
    readings,
    readingsOf,
    staticLine,
    useActionLog
} from "../../lineChart";

function Clicks({ hint, kind }: { hint: string; kind: "objects" | "sums" | "dynamic" }): ReactElement {
    const [log, add] = useActionLog();
    const onClick = (row: Parameters<typeof describe>[0]): void => add(`On click ran for: ${describe(row)}`);
    return (
        <Demo
            hint={hint}
            lines={() =>
                kind === "dynamic"
                    ? [dynamicLine(readings, { lineStyle: "lineWithMarkers", onClick })]
                    : [
                          staticLine("North", readingsOf("North"), {
                              lineStyle: "lineWithMarkers",
                              onClick
                          })
                      ].map(line =>
                          kind === "sums"
                              ? staticLine("All sales", readings, {
                                    lineStyle: "lineWithMarkers",
                                    aggregation: "sum",
                                    x: "text",
                                    onClick
                                })
                              : line
                      )
            }
            patch={{ showLegend: kind === "dynamic" }}
        >
            <ActionLog log={log} />
        </Demo>
    );
}

export default {
    "One object per point": () => (
        <Clicks
            kind="objects"
            hint="Click a point: the on click action runs once, for the object the point was drawn from. The action gets that object."
        />
    ),
    "Points that add up objects": () => (
        <Clicks
            kind="sums"
            hint="When a point adds up several objects (here the two regions of a month), the action runs once, for one of those objects (the North one here)."
        />
    ),
    "Dynamic series": () => (
        <Clicks
            kind="dynamic"
            hint="The same for a dynamic series: the action of the series setting runs for the object behind the point you click."
        />
    )
};
