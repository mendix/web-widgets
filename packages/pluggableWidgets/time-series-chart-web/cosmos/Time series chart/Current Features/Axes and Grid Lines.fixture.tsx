import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo, monthly, staticLine, visitsOf } from "../../timeSeries";

const web = visitsOf("Web", 30);

export default {
    "Axis titles": () => (
        <Demo
            hint="The X axis label and the Y axis label are texts under the chart and next to it."
            lines={() => [staticLine("Web", web)]}
            patch={{
                showLegend: false,
                showRangeSlider: false,
                xAxisLabel: dynamic.available("Day"),
                yAxisLabel: dynamic.available("Visits")
            }}
        />
    ),
    "No grid lines": () => (
        <Demo
            hint="Grid lines is None by default."
            lines={() => [staticLine("Web", web)]}
            patch={{ showLegend: false, showRangeSlider: false, gridLines: "none" }}
        />
    ),
    "Horizontal grid lines": () => (
        <Demo
            hint="Horizontal draws a line for every step of the Y axis."
            lines={() => [staticLine("Web", web)]}
            patch={{ showLegend: false, showRangeSlider: false, gridLines: "horizontal" }}
        />
    ),
    "Vertical grid lines": () => (
        <Demo
            hint="Vertical draws a line for every step of the time axis."
            lines={() => [staticLine("Web", web)]}
            patch={{ showLegend: false, showRangeSlider: false, gridLines: "vertical" }}
        />
    ),
    "Both grid lines": () => (
        <Demo
            hint="Both draws horizontal and vertical lines."
            lines={() => [staticLine("Web", web)]}
            patch={{ showLegend: false, showRangeSlider: false, gridLines: "both" }}
        />
    ),
    "Y axis starts at zero": () => (
        <Demo
            hint="The Y axis range mode is under the advanced options. The default, To zero, starts the Y axis at zero."
            lines={() => [staticLine("Web", monthly)]}
            patch={{ showLegend: false, showRangeSlider: false, enableAdvancedOptions: true, yAxisRangeMode: "tozero" }}
        />
    ),
    "Y axis fits the data": () => (
        <Demo
            hint="With the range mode Normal the Y axis only covers the values of the data, so differences look bigger."
            lines={() => [staticLine("Web", monthly)]}
            patch={{ showLegend: false, showRangeSlider: false, enableAdvancedOptions: true, yAxisRangeMode: "normal" }}
        />
    )
};
