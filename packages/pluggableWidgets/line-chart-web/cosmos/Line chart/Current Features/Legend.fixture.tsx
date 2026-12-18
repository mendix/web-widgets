import type { LinesType } from "../../../typings/LineChartProps";
import { Demo, readingsOf, staticLine } from "../../lineChart";

const two = (): LinesType[] => [staticLine("North", readingsOf("North")), staticLine("South", readingsOf("South"))];

export default {
    "Legend shown": () => (
        <Demo
            hint="The legend lists the series. Click a name to hide its line, and click it again to bring it back."
            lines={two}
            patch={{ showLegend: true }}
        />
    ),
    "Legend hidden": () => (
        <Demo
            hint="Without the legend the chart gives no way to tell the series apart."
            lines={two}
            patch={{ showLegend: false }}
        />
    )
};
