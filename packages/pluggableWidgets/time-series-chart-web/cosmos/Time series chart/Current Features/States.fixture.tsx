import { Demo, staticLine, visitsOf } from "../../timeSeries";

export default {
    Loading: () => (
        <Demo
            hint="While the list has not arrived the widget draws nothing, and the chart appears when the list does."
            lines={() => [staticLine("Web", visitsOf("Web", 30), { loading: true })]}
        />
    ),
    "No objects": () => (
        <Demo
            hint="A list without objects gives a chart with its axes and no line."
            lines={() => [staticLine("Web", [])]}
        />
    ),
    "One point": () => (
        <Demo
            hint="One object gives one point."
            lines={() => [staticLine("Web", visitsOf("Web", 1), { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    "Lines over different periods": () => (
        <Demo
            hint="Lines do not need the same dates: the Web line covers the first 20 days and the App line the last 20 of the 60."
            lines={() => [staticLine("Web", visitsOf("Web", 20)), staticLine("App", visitsOf("App").slice(40))]}
        />
    )
};
