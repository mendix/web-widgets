import type { SeriesType } from "../../../typings/ColumnChartProps";
import { Demo, salesOf, staticSeries } from "../../columnChart";

const two = (): SeriesType[] => [staticSeries("2025", salesOf("2025")), staticSeries("2026", salesOf("2026"))];

export default {
    "Legend shown": () => (
        <Demo
            hint="The legend lists the series. Click a name to hide its columns, and click it again to bring them back."
            series={two}
            patch={{ showLegend: true }}
        />
    ),
    "Legend hidden": () => (
        <Demo
            hint="Without the legend the chart gives no way to tell the series apart."
            series={two}
            patch={{ showLegend: false }}
        />
    )
};
