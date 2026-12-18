import { oneSeries, PlaygroundDemo, twoSeries } from "../../playgroundHost";

export default {
    "One trace": () => (
        <PlaygroundDemo
            open
            series={oneSeries}
            hint="The list at the top of the editor has Layout, one entry for each trace (named after its series), and Configuration. This chart has one series, so it has one trace entry."
        />
    ),
    "Two traces": () => (
        <PlaygroundDemo
            open
            series={twoSeries}
            hint="With two series the list has two trace entries. The link under the editor changes with the view: Layout, Trace or Config attributes of Plotly."
        />
    )
};
