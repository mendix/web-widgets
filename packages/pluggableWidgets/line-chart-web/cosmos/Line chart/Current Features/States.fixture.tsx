import { Demo, readings, readingsOf, staticLine } from "../../lineChart";

const mixed = [
    { id: "n1", month: new Date(Date.UTC(2026, 0, 1)), n: 1, label: "Jan", region: "North", amount: 30 },
    { id: "n2", month: new Date(Date.UTC(2026, 1, 1)), n: 2, label: "Feb", region: "North", amount: -20 },
    { id: "n3", month: new Date(Date.UTC(2026, 2, 1)), n: 3, label: "Mar", region: "North", amount: 15 },
    { id: "n4", month: new Date(Date.UTC(2026, 3, 1)), n: 4, label: "Apr", region: "North", amount: -10 }
] as const;

export default {
    Loading: () => (
        <Demo
            hint="While the list has not arrived the widget draws nothing."
            lines={() => [staticLine("North", readingsOf("North"), { loading: true })]}
        />
    ),
    "No objects": () => (
        <Demo
            hint="A list without objects gives a chart with its axes and no line."
            lines={() => [staticLine("North", [])]}
        />
    ),
    "One point": () => (
        <Demo
            hint="One object gives one point. A line needs two, so the point is drawn as a dot when the line style has markers."
            lines={() => [staticLine("North", readings.slice(0, 1), { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false }}
        />
    ),
    "Negative amounts": () => (
        <Demo
            hint="A negative amount is drawn below the zero line."
            lines={() => [staticLine("North", [...mixed], { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false }}
        />
    )
};
