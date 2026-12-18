import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo, readingsOf, staticLine, XKind } from "../../lineChart";

const one =
    (x: XKind = "date") =>
    () => [staticLine("North", readingsOf("North"), { x })];

export default {
    "No axis titles": () => (
        <Demo
            hint="Both axis labels are empty, so the chart has no titles."
            lines={one()}
            patch={{ showLegend: false }}
        />
    ),
    "Axis titles": () => (
        <Demo
            hint="The X axis label sits under the months and the Y axis label beside the amounts."
            lines={one()}
            patch={{
                showLegend: false,
                xAxisLabel: dynamic.available("Month"),
                yAxisLabel: dynamic.available("Sales")
            }}
        />
    ),
    "Dates on the X axis": () => (
        <Demo
            hint="When the X attribute is a date the axis is a time axis, with ticks placed by the date."
            lines={one("date")}
            patch={{ showLegend: false }}
        />
    ),
    "Numbers on the X axis": () => (
        <Demo
            hint="When the X attribute is a number the axis is a number axis (the month number here)."
            lines={one("number")}
            patch={{ showLegend: false }}
        />
    ),
    "Text on the X axis": () => (
        <Demo
            hint="When the X attribute is a text each value is a category, in the order of the list."
            lines={one("text")}
            patch={{ showLegend: false }}
        />
    ),
    "Grid lines: none": () => (
        <Demo hint="Grid lines off." lines={one()} patch={{ showLegend: false, gridLines: "none" }} />
    ),
    "Grid lines: horizontal": () => (
        <Demo
            hint="Horizontal lines, one for each step of the amounts."
            lines={one()}
            patch={{ showLegend: false, gridLines: "horizontal" }}
        />
    ),
    "Grid lines: vertical": () => (
        <Demo
            hint="Vertical lines along the months."
            lines={one()}
            patch={{ showLegend: false, gridLines: "vertical" }}
        />
    ),
    "Grid lines: both": () => (
        <Demo hint="Horizontal and vertical lines." lines={one()} patch={{ showLegend: false, gridLines: "both" }} />
    )
};
