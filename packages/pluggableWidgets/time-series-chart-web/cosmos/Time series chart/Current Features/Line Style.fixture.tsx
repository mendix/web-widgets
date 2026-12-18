import { Demo, staticLine, visitsOf } from "../../timeSeries";

const web = visitsOf("Web", 20);

export default {
    Line: () => (
        <Demo
            hint="The Line style draws the points joined by a line."
            lines={() => [staticLine("Web", web, { lineStyle: "line" })]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    "Line with markers": () => (
        <Demo
            hint="Line with markers draws a marker on every point as well."
            lines={() => [staticLine("Web", web, { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    Spline: () => (
        <Demo
            hint="The interpolation decides how the points are joined: linear draws straight segments, spline draws a smooth curve through the points."
            lines={() => [staticLine("Web", web, { interpolation: "spline", lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    Colors: () => (
        <Demo
            hint="The line color and the marker color are settings of the line. This line is orange with dark blue markers."
            lines={() => [
                staticLine("Web", web, { lineStyle: "lineWithMarkers", lineColor: "#ff8a00", markerColor: "#252543" })
            ]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    )
};
