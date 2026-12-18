import type { SeriesType } from "../../../typings/ColumnChartProps";
import { Demo, salesOf, staticSeries } from "../../columnChart";

const one = (): SeriesType[] => [staticSeries("2026", salesOf("2026"))];

export default {
    "Default size": () => (
        <Demo
            hint="The size of a new Column chart: width 100% of the space it has, height 75% of the width."
            series={one}
            patch={{ showLegend: false }}
        />
    ),
    "Full width, fixed height": () => (
        <Demo
            hint="Width 100% of the space it has, height 320 pixels."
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
