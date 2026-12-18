import type { SeriesType } from "../../../typings/AreaChartProps";
import { Demo, staticSeries, visitsOf } from "../../areaChart";

const one = (): SeriesType[] => [staticSeries("2026", visitsOf("2026"))];

export default {
    "Full width, fixed height": () => (
        <Demo
            hint="Width 100% of the space it has, height 320 pixels (the default)."
            series={one}
            patch={{ showLegend: false, widthUnit: "percentage", width: 100, heightUnit: "pixels", height: 320 }}
        />
    ),
    "Fixed width": () => (
        <Demo
            hint="Width 420 pixels, height 240 pixels."
            series={one}
            patch={{ showLegend: false, widthUnit: "pixels", width: 420, heightUnit: "pixels", height: 240 }}
        />
    ),
    "Height from the width": () => (
        <Demo
            hint="Height is 40% of the width, so the chart keeps its shape when the page gets narrower."
            series={one}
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
