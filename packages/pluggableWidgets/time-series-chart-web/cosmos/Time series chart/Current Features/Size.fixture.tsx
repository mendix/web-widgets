import type { LinesType } from "../../../typings/TimeSeriesProps";
import { Demo, staticLine, visitsOf } from "../../timeSeries";

const one = (): LinesType[] => [staticLine("Web", visitsOf("Web", 30))];

export default {
    "Default size": () => (
        <Demo
            hint="By default the chart is as wide as its container and its height is 75% of its width."
            lines={one}
            patch={{ showLegend: false, showRangeSlider: false }}
        />
    ),
    "Width and height in pixels": () => (
        <Demo
            hint="With pixels for both, the chart is 480 pixels wide and 240 pixels high."
            lines={one}
            patch={{
                showLegend: false,
                showRangeSlider: false,
                widthUnit: "pixels",
                width: 480,
                heightUnit: "pixels",
                height: 240
            }}
        />
    ),
    "Half the width": () => (
        <Demo
            hint="With a width of 50% the chart takes half of its container, and the height follows as a percentage of that width."
            lines={one}
            patch={{ showLegend: false, showRangeSlider: false, widthUnit: "percentage", width: 50 }}
        />
    ),
    "Low chart": () => (
        <Demo
            hint="Height as a percentage of the width: 30% makes a wide, flat chart."
            lines={one}
            patch={{ showLegend: false, showRangeSlider: false, heightUnit: "percentageOfWidth", height: 30 }}
        />
    )
};
