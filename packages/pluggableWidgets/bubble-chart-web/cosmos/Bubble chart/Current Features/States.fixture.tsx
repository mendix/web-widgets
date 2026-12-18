import { companies, Demo, staticLine } from "../../bubbleChart";

export default {
    Loading: () => (
        <Demo
            hint="While the list has not arrived the widget draws nothing: no chart and no axes."
            lines={() => [staticLine("Companies", companies, { loading: true })]}
        />
    ),
    "No objects": () => (
        <Demo
            hint="A list without objects gives a chart with its axes and no bubbles."
            lines={() => [staticLine("Companies", [])]}
        />
    ),
    "One bubble": () => (
        <Demo
            hint="One object gives one bubble."
            lines={() => [staticLine("Companies", companies.slice(0, 1))]}
            patch={{ showLegend: false }}
        />
    )
};
