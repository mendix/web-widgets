import { Demo, monthly, staticLine, visitsOf } from "../../timeSeries";

export default {
    "With range slider": () => (
        <Demo
            hint="The range slider under the chart shows the whole period. Drag its handles to narrow the period the chart shows."
            lines={() => [staticLine("Web", visitsOf("Web"))]}
            patch={{ showLegend: false, showRangeSlider: true }}
        />
    ),
    "Without range slider": () => (
        <Demo
            hint="With Show range slider off, the chart has no slider and always shows the whole period."
            lines={() => [staticLine("Web", visitsOf("Web"))]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    "Months in a year": () => (
        <Demo
            hint="The time axis picks its own steps from the dates: this series has one reading a month for a year."
            lines={() => [staticLine("Web", monthly, { lineStyle: "lineWithMarkers" })]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    )
};
