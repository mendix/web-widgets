import type { LinesType } from "../../../typings/LineChartProps";
import { Demo, LineOptions, readingsOf, staticLine } from "../../lineChart";

const two = (options: LineOptions) => (): LinesType[] => [
    staticLine("North", readingsOf("North"), options),
    staticLine("South", readingsOf("South"), options)
];

export default {
    Line: () => (
        <Demo hint="Line style Line draws the line only, with no markers." lines={two({ lineStyle: "line" })} />
    ),
    "Line with markers": () => (
        <Demo
            hint="Line style Line with markers adds a dot at every point, and the dots can have their own color."
            lines={two({ lineStyle: "lineWithMarkers" })}
        />
    ),
    "Custom, from the series options": () => (
        <Demo
            hint={`Line style Custom leaves the look to the JSON of the series options. This one draws dots and no line: {"mode":"markers"}.`}
            lines={two({ lineStyle: "custom", customSeriesOptions: '{"mode":"markers"}' })}
        />
    ),
    "Straight lines": () => (
        <Demo
            hint="Interpolation Linear joins the points with straight lines."
            lines={two({ lineStyle: "lineWithMarkers", interpolation: "linear" })}
        />
    ),
    "Curved lines": () => (
        <Demo
            hint="Interpolation Curved joins the same points with a smooth curve."
            lines={two({ lineStyle: "lineWithMarkers", interpolation: "spline" })}
        />
    )
};
