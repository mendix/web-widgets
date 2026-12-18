import { ReactElement } from "react";
import {
    ActionLog,
    Demo,
    describe,
    dynamicSeries,
    allVisits,
    staticSeries,
    useActionLog,
    visitsOf
} from "../../areaChart";

function Clicks({ hint, kind }: { hint: string; kind: "objects" | "dynamic" }): ReactElement {
    const [log, add] = useActionLog();
    const onClick = (row: Parameters<typeof describe>[0]): void => add(`On click ran for: ${describe(row)}`);
    return (
        <Demo
            hint={hint}
            series={() =>
                kind === "dynamic"
                    ? [
                          dynamicSeries(allVisits, {
                              groupBy: "year",
                              aggregation: "none",
                              lineStyle: "lineWithMarkers",
                              onClick
                          })
                      ]
                    : [
                          staticSeries(
                              "2026 website",
                              visitsOf("2026").filter(row => row.channel === "Web"),
                              { aggregation: "none", lineStyle: "lineWithMarkers", onClick }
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
    "One object per point": () => (
        <Clicks
            kind="objects"
            hint="Click a point: the on click action runs once, for the object the point was drawn from. The action gets that object."
        />
    ),
    "Dynamic series": () => (
        <Clicks
            kind="dynamic"
            hint="The same for a dynamic series: the action of the series setting runs for the object behind the point you click."
        />
    )
};
