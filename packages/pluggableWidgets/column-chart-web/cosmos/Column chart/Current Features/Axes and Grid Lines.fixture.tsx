import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { SeriesType } from "../../../typings/ColumnChartProps";
import { Demo, salesOf, staticSeries } from "../../columnChart";

const one = (): SeriesType[] => [staticSeries("2026", salesOf("2026"))];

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
            hint="The X axis label sits under the products and the Y axis label beside the amounts."
            series={one}
            patch={{
                showLegend: false,
                xAxisLabel: dynamic.available("Product"),
                yAxisLabel: dynamic.available("Sales (units)")
            }}
        />
    ),
    "Grid lines: none": () => (
        <Demo hint="Grid lines off." series={one} patch={{ showLegend: false, gridLines: "none" }} />
    ),
    "Grid lines: horizontal": () => (
        <Demo
            hint="Horizontal lines along the amounts."
            series={one}
            patch={{ showLegend: false, gridLines: "horizontal" }}
        />
    ),
    "Grid lines: vertical": () => (
        <Demo
            hint="Vertical lines, one at each product."
            series={one}
            patch={{ showLegend: false, gridLines: "vertical" }}
        />
    ),
    "Grid lines: both": () => (
        <Demo hint="Horizontal and vertical lines." series={one} patch={{ showLegend: false, gridLines: "both" }} />
    )
};
