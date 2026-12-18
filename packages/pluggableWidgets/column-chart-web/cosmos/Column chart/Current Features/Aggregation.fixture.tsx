import { ReactElement } from "react";
import type { AggregationTypeEnum } from "../../../typings/ColumnChartProps";
import { Demo, sales, staticSeries } from "../../columnChart";

function Aggregation({ aggregation, hint }: { aggregation: AggregationTypeEnum; hint: string }): ReactElement {
    return (
        <Demo
            hint={hint}
            series={() => [staticSeries("All sales", sales, { aggregation })]}
            patch={{ showLegend: false }}
        />
    );
}

const rows = "Each product has four rows: two years in two regions.";

export default {
    Sum: () => (
        <Aggregation aggregation="sum" hint={`${rows} Sum adds them up: Chairs 140, Lamps 90, Sofas 90, Tables 110.`} />
    ),
    Average: () => (
        <Aggregation aggregation="avg" hint={`${rows} Average: Chairs 35, Lamps 22.5, Sofas 22.5, Tables 27.5.`} />
    ),
    Minimum: () => (
        <Aggregation aggregation="min" hint={`${rows} Minimum: Chairs 20, Lamps 15, Sofas 10, Tables 20.`} />
    ),
    Maximum: () => (
        <Aggregation aggregation="max" hint={`${rows} Maximum: Chairs 50, Lamps 30, Sofas 35, Tables 35.`} />
    ),
    Count: () => (
        <Aggregation aggregation="count" hint={`${rows} Count: every product has 4 rows, so all columns are equal.`} />
    )
};
