import { Demo, dynamicSeries, staticSeries, visitsOf } from "../../areaChart";

export default {
    "Default colors": () => (
        <Demo
            hint="Without color settings the chart library picks the colors."
            series={() => [staticSeries("2026", visitsOf("2026"), { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false }}
        />
    ),
    "Line, marker and fill": () => (
        <Demo
            hint="Each series has an expression for the line color, the marker color and the fill color. Here the line is blue, the markers orange and the area light blue."
            series={() => [
                staticSeries("2026", visitsOf("2026"), {
                    lineStyle: "lineWithMarkers",
                    lineColor: "#264ae5",
                    markerColor: "#ff8a00",
                    fillColor: "rgba(38, 74, 229, 0.25)"
                })
            ]}
            patch={{ showLegend: false }}
        />
    ),
    "Fill only": () => (
        <Demo
            hint="Only the fill color is set: the area is green, and the line keeps the color the chart library gives it."
            series={() => [staticSeries("2026", visitsOf("2026"), { fillColor: "rgba(22, 170, 22, 0.35)" })]}
            patch={{ showLegend: false }}
        />
    ),
    "Dynamic series, colors by group": () => (
        <Demo
            hint="For a dynamic series the expressions run for the objects of each group, so each group gets its own colors: web green, app purple."
            series={() => [dynamicSeries(visitsOf("2026"), { groupBy: "channel", colorByGroup: true })]}
        />
    )
};
