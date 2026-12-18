import { Demo, sales, salesOf, staticSeries } from "../../columnChart";

const negative = [
    { id: "n1", product: "Chairs", year: "2026", region: "North", amount: 30 },
    { id: "n2", product: "Lamps", year: "2026", region: "North", amount: -20 },
    { id: "n3", product: "Sofas", year: "2026", region: "North", amount: 15 },
    { id: "n4", product: "Tables", year: "2026", region: "North", amount: -10 }
] as const;

export default {
    Loading: () => (
        <Demo
            hint="While the list has not arrived the widget draws nothing, and the chart appears when the list does."
            series={() => [staticSeries("2026", salesOf("2026"), { loading: true })]}
        />
    ),
    "No objects": () => (
        <Demo
            hint="A list without objects gives a chart with its axes and no columns."
            series={() => [staticSeries("2026", [])]}
        />
    ),
    "One column": () => (
        <Demo
            hint="One object gives one column."
            series={() => [staticSeries("2026", sales.slice(0, 1))]}
            patch={{ showLegend: false }}
        />
    ),
    "Negative amounts": () => (
        <Demo
            hint="A negative amount is drawn below the zero line."
            series={() => [staticSeries("2026", [...negative])]}
            patch={{ showLegend: false }}
        />
    )
};
