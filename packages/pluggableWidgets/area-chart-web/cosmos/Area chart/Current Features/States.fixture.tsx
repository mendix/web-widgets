import { Demo, staticSeries, visitsOf, allVisits } from "../../areaChart";

const negative = [
    { ...allVisits[0], id: "n1", month: "Jan", amount: 30 },
    { ...allVisits[1], id: "n2", month: "Feb", amount: -20 },
    { ...allVisits[2], id: "n3", month: "Mar", amount: 15 },
    { ...allVisits[3], id: "n4", month: "Apr", amount: -10 }
];

export default {
    Loading: () => (
        <Demo
            hint="While the list has not arrived the widget draws nothing: no chart, no axes."
            series={() => [staticSeries("2026", visitsOf("2026"), { loading: true })]}
        />
    ),
    "No objects": () => (
        <Demo
            hint="A list without objects gives a chart with its axes and no line."
            series={() => [staticSeries("2026", [])]}
        />
    ),
    "One point": () => (
        <Demo
            hint="One object gives one point."
            series={() => [staticSeries("2026", visitsOf("2026").slice(0, 1), { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false }}
        />
    ),
    "Negative amounts": () => (
        <Demo
            hint="A negative amount is drawn under the zero line."
            series={() => [staticSeries("2026", negative, { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false }}
        />
    )
};
