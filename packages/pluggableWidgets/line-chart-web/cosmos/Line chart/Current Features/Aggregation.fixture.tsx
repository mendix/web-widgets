import { ReactElement } from "react";
import type { AggregationTypeEnum } from "../../../typings/LineChartProps";
import { Demo, readings, staticLine } from "../../lineChart";

function Aggregation({ aggregation, hint }: { aggregation: AggregationTypeEnum; hint: string }): ReactElement {
    return (
        <Demo
            hint={hint}
            lines={() => [staticLine("All sales", readings, { aggregation, x: "text", lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false }}
        />
    );
}

const rows = "Each month has two rows: the North and the South.";

export default {
    None: () => (
        <Aggregation
            aggregation="none"
            hint={`${rows} With no aggregation every row is a point, so the line goes through both rows of each month: 12 points.`}
        />
    ),
    Sum: () => (
        <Aggregation
            aggregation="sum"
            hint={`${rows} Sum adds them up: Jan 50, Feb 67, Mar 71, Apr 85, May 102, Jun 110.`}
        />
    ),
    Average: () => (
        <Aggregation
            aggregation="avg"
            hint={`${rows} Average: Jan 25, Feb 33.5, Mar 35.5, Apr 42.5, May 51, Jun 55.`}
        />
    ),
    Minimum: () => (
        <Aggregation aggregation="min" hint={`${rows} Minimum: Jan 20, Feb 25, Mar 33, Apr 30, May 41, Jun 52.`} />
    ),
    Maximum: () => (
        <Aggregation aggregation="max" hint={`${rows} Maximum: Jan 30, Feb 42, Mar 38, Apr 55, May 61, Jun 58.`} />
    ),
    Count: () => (
        <Aggregation aggregation="count" hint={`${rows} Count: every month has 2 rows, so the line is flat at 2.`} />
    )
};
