import { Demo, describe, staticLine, visitsOf } from "../../timeSeries";

export default {
    "Hover text": () => (
        <Demo
            hint="The tooltip hover text is an expression that gives a text for each object. Hover a point to read it."
            lines={() => [staticLine("Web", visitsOf("Web", 20), { tooltip: describe, lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    "No hover text": () => (
        <Demo
            hint="Without a hover text expression the chart shows no tooltip."
            lines={() => [staticLine("Web", visitsOf("Web", 20), { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    )
};
