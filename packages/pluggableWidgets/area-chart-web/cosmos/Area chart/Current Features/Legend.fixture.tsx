import type { SeriesType } from "../../../typings/AreaChartProps";
import { Demo, staticSeries, visitsOf } from "../../areaChart";

const two = (): SeriesType[] => [staticSeries("2025", visitsOf("2025")), staticSeries("2026", visitsOf("2026"))];

export default {
    "Legend shown": () => (
        <Demo
            hint="The legend lists the series. Click a name to hide its line and area, and click it again to bring them back."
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
