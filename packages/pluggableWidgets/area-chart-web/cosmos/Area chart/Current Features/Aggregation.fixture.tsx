import { ReactElement } from "react";
import type { AggregationTypeEnum } from "../../../typings/AreaChartProps";
import { Demo, staticSeries, visitsOf } from "../../areaChart";

const rows = visitsOf("2026");

const aggregated = (aggregation: AggregationTypeEnum, hint: string): ReactElement => (
    <Demo
        hint={hint}
        series={() => [staticSeries("2026", rows, { aggregation, lineStyle: "lineWithMarkers" })]}
        patch={{ showLegend: false }}
    />
);

export default {
    Sum: () =>
        aggregated(
            "sum",
            "Objects at the same position on the X axis are added up. In January the website gave 120 visits and the app 60, so the point is 180."
        ),
    Average: () =>
        aggregated("avg", "The average of the objects at the same position: January is (120 + 60) / 2 = 90."),
    Minimum: () => aggregated("min", "The smallest amount at each position: January is 60."),
    Maximum: () => aggregated("max", "The largest amount at each position: January is 120."),
    Count: () =>
        aggregated("count", "The number of objects at each position, whatever their amounts: every month has 2."),
    First: () => aggregated("first", "The amount of the first object at each position: January is 120, the website."),
    Last: () => aggregated("last", "The amount of the last object at each position: January is 60, the app."),
    None: () =>
        aggregated(
            "none",
            "Nothing is added up: every object is a point of its own, so each month has two points, one for each channel."
        )
};
