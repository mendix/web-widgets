import { staticSeries, salesOf } from "../../../../bar-chart-web/cosmos/barChart";
import { PlaygroundDemo, Snippet, twoSeries } from "../../playgroundHost";

export default {
    "Layout from Studio Pro": () => (
        <PlaygroundDemo
            open
            series={twoSeries}
            patch={{ enableAdvancedOptions: true, customLayout: '{"title": {"text": "From Studio Pro"}}' }}
            hint="The Layout view starts with the layout JSON set in the advanced options of the chart in Studio Pro, here a title. The read-only panel under the editor shows the other layout settings that come from the properties of the chart, such as the font, the margins, the axes and the legend. Type another title in the editor and it takes the place of the one from Studio Pro."
        >
            <Snippet>{'{"title": {"text": "Typed in the editor"}}'}</Snippet>
        </PlaygroundDemo>
    ),
    "Trace from Studio Pro": () => (
        <PlaygroundDemo
            open
            series={() => [staticSeries("2025", salesOf("2025"), { customSeriesOptions: '{"opacity": 0.5}' })]}
            hint="Choose the 2025 trace. The editor starts with the custom series options set on that series in Studio Pro, here an opacity of 0.5, and the bars are drawn with it. The read-only panel shows the other settings of the trace that come from the properties of the chart: its name, hover text, type and marker."
        />
    )
};
