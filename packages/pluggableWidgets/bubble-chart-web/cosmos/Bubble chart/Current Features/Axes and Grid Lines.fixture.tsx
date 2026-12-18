import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { LinesType } from "../../../typings/BubbleChartProps";
import { companiesIn, Demo, staticLine } from "../../bubbleChart";

const europe = (): LinesType[] => [staticLine("Europe", companiesIn("Europe"))];

export default {
    "No axis titles": () => (
        <Demo
            hint="Without X and Y axis titles the axes are drawn with their numbers only."
            lines={europe}
            patch={{ showLegend: false }}
        />
    ),
    "Axis titles": () => (
        <Demo
            hint="The X and Y axis titles are texts, shown beside the axes."
            lines={europe}
            patch={{
                showLegend: false,
                xAxisLabel: dynamic.available("Revenue (millions)"),
                yAxisLabel: dynamic.available("Profit margin (%)")
            }}
        />
    ),
    "Grid lines: none": () => (
        <Demo
            hint="Grid lines set to None, the default: no lines across the plot area."
            lines={europe}
            patch={{ showLegend: false, gridLines: "none" }}
        />
    ),
    "Grid lines: horizontal": () => (
        <Demo
            hint="Horizontal grid lines run across the plot area at each tick of the Y axis."
            lines={europe}
            patch={{ showLegend: false, gridLines: "horizontal" }}
        />
    ),
    "Grid lines: vertical": () => (
        <Demo
            hint="Vertical grid lines run up the plot area at each tick of the X axis."
            lines={europe}
            patch={{ showLegend: false, gridLines: "vertical" }}
        />
    ),
    "Grid lines: both": () => (
        <Demo hint="Both sets of grid lines." lines={europe} patch={{ showLegend: false, gridLines: "both" }} />
    )
};
