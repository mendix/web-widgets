import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { SeriesType } from "../../../typings/AreaChartProps";
import { Demo, staticSeries, visitsOf } from "../../areaChart";

const one = (): SeriesType[] => [staticSeries("2026", visitsOf("2026"))];

export default {
    "No axis titles": () => (
        <Demo
            hint="Both axis labels are empty, so the chart has no titles."
            series={one}
            patch={{ showLegend: false }}
        />
    ),
    "Axis titles": () => (
        <Demo
            hint="The X axis label sits under the months and the Y axis label beside the visits."
            series={one}
            patch={{
                showLegend: false,
                xAxisLabel: dynamic.available("Month"),
                yAxisLabel: dynamic.available("Visits")
            }}
        />
    ),
    "Grid lines: none": () => (
        <Demo hint="Grid lines off." series={one} patch={{ showLegend: false, gridLines: "none" }} />
    ),
    "Grid lines: horizontal": () => (
        <Demo
            hint="Horizontal lines along the visits."
            series={one}
            patch={{ showLegend: false, gridLines: "horizontal" }}
        />
    ),
    "Grid lines: vertical": () => (
        <Demo
            hint="Vertical lines along the months."
            series={one}
            patch={{ showLegend: false, gridLines: "vertical" }}
        />
    ),
    "Grid lines: both": () => (
        <Demo hint="Horizontal and vertical lines." series={one} patch={{ showLegend: false, gridLines: "both" }} />
    ),
    "Dates on the X axis": () => (
        <Demo
            hint="When the X attribute is a date, the axis becomes a time axis and the points are placed by date."
            series={() => [staticSeries("2026", visitsOf("2026"), { xAs: "date" })]}
            patch={{ showLegend: false, xAxisLabel: dynamic.available("Date") }}
        />
    )
};
