import Plotly from "plotly.js-dist-min";
import { ReactElement, ReactNode, useEffect, useRef } from "react";
import type { SeriesType } from "../../../typings/ColumnChartProps";
import { Demo, describe, salesOf, staticSeries } from "../../columnChart";

// The chart library has the call, but its type declarations do not list it.
const { Fx } = Plotly as unknown as {
    Fx: { hover(root: HTMLElement, points: Array<{ curveNumber: number; pointNumber: number }>): void };
};

/** Hovers a column of the real chart by Plotly's own call, so the tooltip is open without moving the mouse. */
function HoverOnLoad({ children }: { children: ReactNode }): ReactElement {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let tries = 0;
        const timer = setInterval(() => {
            const plot = hostRef.current?.querySelector<HTMLElement>(".js-plotly-plot");
            if (plot && plot.querySelector(".barlayer .point")) {
                Fx.hover(plot, [{ curveNumber: 0, pointNumber: 1 }]);
                clearInterval(timer);
            } else if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, []);
    return <div ref={hostRef}>{children}</div>;
}

const north = (): SeriesType[] => [
    staticSeries(
        "2026 North",
        salesOf("2026").filter(row => row.region === "North"),
        { aggregation: "none", tooltip: describe }
    )
];

export default {
    "No tooltip text": () => (
        <Demo
            hint="Without a tooltip text, pointing at a column shows its amount."
            series={() => [staticSeries("2026", salesOf("2026"))]}
            patch={{ showLegend: false }}
        />
    ),
    "Tooltip text from an expression": () => (
        <HoverOnLoad>
            <Demo
                hint="The tooltip text is an expression that runs for each object, and each column here is one object. The second column is open; point at the others to see theirs."
                series={north}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    ),
    "Columns that add up objects": () => (
        <HoverOnLoad>
            <Demo
                hint="When a column adds up several objects (here the two regions), its tooltip shows the amount, not the text, even though the series has a tooltip text."
                series={() => [staticSeries("2026", salesOf("2026"), { tooltip: describe })]}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    )
};
