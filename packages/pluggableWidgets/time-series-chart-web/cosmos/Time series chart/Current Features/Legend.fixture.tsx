import { Demo, staticLine, visitsOf } from "../../timeSeries";

export default {
    "Legend shown": () => (
        <Demo
            hint="The legend names each line. Click a name to hide its line, and click it again to show the line."
            lines={() => [staticLine("Web", visitsOf("Web", 30)), staticLine("App", visitsOf("App", 30))]}
            patch={{ showLegend: true, showRangeSlider: false }}
        />
    ),
    "Legend hidden": () => (
        <Demo
            hint="With Show legend off the chart has no legend."
            lines={() => [staticLine("Web", visitsOf("Web", 30)), staticLine("App", visitsOf("App", 30))]}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    )
};
