import type { LinesType } from "../../../typings/BubbleChartProps";
import { companiesIn, Demo, staticLine } from "../../bubbleChart";

const two = (): LinesType[] => [staticLine("Europe", companiesIn("Europe")), staticLine("Asia", companiesIn("Asia"))];

export default {
    "Legend shown": () => (
        <Demo
            hint="Show legend is on (the default): each line has an entry with its name and color."
            lines={two}
            patch={{ showLegend: true }}
        />
    ),
    "Legend hidden": () => (
        <Demo hint="Show legend is off: the chart has no legend." lines={two} patch={{ showLegend: false }} />
    )
};
