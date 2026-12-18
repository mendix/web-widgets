import type { InterpolationEnum, LineStyleEnum } from "../../../typings/AreaChartProps";
import { Demo, staticSeries, visitsOf } from "../../areaChart";

const one =
    (interpolation: InterpolationEnum, lineStyle: LineStyleEnum, customSeriesOptions = "") =>
    () => [staticSeries("2026", visitsOf("2026"), { interpolation, lineStyle, customSeriesOptions })];

export default {
    "Straight lines": () => (
        <Demo
            hint="Interpolation linear joins the points with straight lines."
            series={one("linear", "line")}
            patch={{ showLegend: false }}
        />
    ),
    "Smooth lines": () => (
        <Demo
            hint="Interpolation spline joins the points with a smooth curve."
            series={one("spline", "line")}
            patch={{ showLegend: false }}
        />
    ),
    "Line only": () => (
        <Demo
            hint="Line style Line draws the line and the area, without markers."
            series={one("linear", "line")}
            patch={{ showLegend: false }}
        />
    ),
    "Line with markers": () => (
        <Demo
            hint="Line style Line with markers adds a marker at every point. The marker color setting shows up in the properties only for this style."
            series={one("linear", "lineWithMarkers")}
            patch={{ showLegend: false }}
        />
    ),
    Custom: () => (
        <Demo
            hint={`Line style Custom draws the line and the markers like the style before it, and the series options, which are JSON for the chart library, can change anything. This one draws markers only: {"mode":"markers"}.`}
            series={one("linear", "custom", '{"mode":"markers"}')}
            patch={{ showLegend: false }}
        />
    )
};
