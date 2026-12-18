import { ReactElement } from "react";
import type { LinesType } from "../../../typings/TimeSeriesProps";
import { Demo, orders, staticLine } from "../../timeSeries";

const by = (aggregation: LinesType["aggregationType"], hint: string): (() => ReactElement) =>
    function Aggregation() {
        return (
            <Demo
                hint={hint}
                lines={() => [staticLine("Orders", orders, { aggregation, lineStyle: "lineWithMarkers" })]}
                patch={{ showLegend: false, showRangeSlider: false }}
            />
        );
    };

const note =
    "Ten orders on five days: the amounts are 20 and 40 on day 1, 10, 50 and 30 on day 2, 60 on day 3, 25 and 15 on day 4, 35 and 5 on day 5. ";

export default {
    None: by("none", `${note}With no aggregation every object is a point of its own.`),
    Sum: by("sum", `${note}Sum adds the amounts of the orders of a day: 60, 90, 60, 40 and 40.`),
    Average: by("avg", `${note}Average takes the mean of a day: 30, 30, 60, 20 and 20.`),
    Minimum: by("min", `${note}Minimum takes the smallest amount of a day: 20, 10, 60, 15 and 5.`),
    Maximum: by("max", `${note}Maximum takes the largest amount of a day: 40, 50, 60, 25 and 35.`),
    Count: by("count", `${note}Count gives the number of orders of a day: 2, 3, 1, 2 and 2.`),
    First: by("first", `${note}First takes the first amount of a day: 20, 10, 60, 25 and 35.`),
    Last: by("last", `${note}Last takes the last amount of a day: 40, 30, 60, 15 and 5.`)
};
