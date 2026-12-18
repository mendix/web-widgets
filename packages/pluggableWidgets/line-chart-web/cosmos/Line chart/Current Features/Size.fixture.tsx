import type { LinesType } from "../../../typings/LineChartProps";
import { Demo, readingsOf, staticLine } from "../../lineChart";

const one = (): LinesType[] => [staticLine("North", readingsOf("North"))];

export default {
    "Full width, fixed height": () => (
        <Demo
            hint="Width 100% of the space it has, height 320 pixels."
            lines={one}
            patch={{ showLegend: false, widthUnit: "percentage", width: 100, heightUnit: "pixels", height: 320 }}
        />
    ),
    "Fixed width": () => (
        <Demo
            hint="Width 420 pixels, height 240 pixels."
            lines={one}
            patch={{ showLegend: false, widthUnit: "pixels", width: 420, heightUnit: "pixels", height: 240 }}
        />
    ),
    "Height from the width": () => (
        <Demo
            hint="Height is 40% of the width, so the chart keeps its shape when the page gets narrower. A new chart starts at 75%."
            lines={one}
            patch={{
                showLegend: false,
                widthUnit: "percentage",
                width: 100,
                heightUnit: "percentageOfWidth",
                height: 40
            }}
        />
    )
};
