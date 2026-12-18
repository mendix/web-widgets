import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { GridLinesEnum } from "../../../typings/HeatMapProps";
import { chartProps, Demo, tickets } from "../../heatmap";

const grid = (gridLines: GridLinesEnum, hint: string) => () => (
    <Demo hint={hint} props={() => chartProps(tickets, { sorted: true }, { gridLines })} />
);

export default {
    "Axis titles": () => (
        <Demo
            hint="The X and Y axis labels are texts the developer sets; here Weekday and Team."
            props={() =>
                chartProps(
                    tickets,
                    { sorted: true },
                    { xAxisLabel: dynamic.available("Weekday"), yAxisLabel: dynamic.available("Team") }
                )
            }
        />
    ),
    "No axis titles": () => (
        <Demo
            hint="Without labels the axes only show the values of the X and Y attributes."
            props={() => chartProps(tickets, { sorted: true })}
        />
    ),
    "No grid lines": grid("none", "Grid lines set to none."),
    "Horizontal grid lines": grid("horizontal", "Grid lines set to horizontal."),
    "Vertical grid lines": grid("vertical", "Grid lines set to vertical."),
    "Both grid lines": grid("both", "Grid lines set to both.")
};
