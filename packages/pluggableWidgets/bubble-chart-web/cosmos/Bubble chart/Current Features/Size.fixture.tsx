import type { LinesType } from "../../../typings/BubbleChartProps";
import { companiesIn, Demo, staticLine } from "../../bubbleChart";

const one = (): LinesType[] => [staticLine("Europe", companiesIn("Europe"))];

export default {
    "Full width, fixed height": () => (
        <Demo
            hint="Width 100% of the space it has, height 360 pixels. The chart is 700 by 360 pixels here."
            lines={one}
            patch={{ showLegend: false, widthUnit: "percentage", width: 100, heightUnit: "pixels", height: 360 }}
        />
    ),
    "Fixed width": () => (
        <Demo
            hint="Width 420 pixels, height 260 pixels. Auto scale sizes the biggest bubble from these numbers, 10 percent of (420 + 260) / 2, so it is 34 pixels."
            lines={one}
            patch={{ showLegend: false, widthUnit: "pixels", width: 420, heightUnit: "pixels", height: 260 }}
        />
    ),
    "Height from the width": () => (
        <Demo
            hint="Height is 50% of the width, so the chart keeps its shape when the page gets narrower. Auto scale uses the numbers 100 and 50, so the bubbles are small here: the biggest is 8 pixels."
            lines={one}
            patch={{
                showLegend: false,
                widthUnit: "percentage",
                width: 100,
                heightUnit: "percentageOfWidth",
                height: 50
            }}
        />
    )
};
