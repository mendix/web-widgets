import type { SeriesType } from "../../../typings/ColumnChartProps";
import { Demo, salesOf, staticSeries } from "../../columnChart";

const two = (): SeriesType[] => [staticSeries("2025", salesOf("2025")), staticSeries("2026", salesOf("2026"))];

export default {
    Grouped: () => (
        <Demo
            hint="Grouped puts the columns of the series side by side for each product, so the series are easy to compare."
            series={two}
            patch={{ barmode: "group" }}
        />
    ),
    Stacked: () => (
        <Demo
            hint="Stacked puts the columns of the series end to end, so each product shows its total (Chairs 60 + 80 = 140)."
            series={two}
            patch={{ barmode: "stack" }}
        />
    )
};
