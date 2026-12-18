import Plotly from "plotly.js-dist-min";
import { ReactElement, ReactNode, useEffect, useRef } from "react";
import type { SeriesType } from "../../../typings/AreaChartProps";
import { Demo, describe, staticSeries, visitsOf } from "../../areaChart";

// The chart library has the call, but its type declarations do not list it.
const { Fx } = Plotly as unknown as {
    Fx: { hover(root: HTMLElement, points: Array<{ curveNumber: number; pointNumber: number }>): void };
};

/** Hovers a point of the real chart by Plotly's own call, so the tooltip is open without moving the mouse. */
function HoverOnLoad({ children }: { children: ReactNode }): ReactElement {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let tries = 0;
        const timer = setInterval(() => {
            const plot = hostRef.current?.querySelector<HTMLElement>(".js-plotly-plot");
            if (plot && plot.querySelector(".scatterlayer .js-line")) {
                Fx.hover(plot, [{ curveNumber: 0, pointNumber: 3 }]);
                clearInterval(timer);
            } else if (++tries > 120) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, []);
    return <div ref={hostRef}>{children}</div>;
}

const web = (): SeriesType[] => [
    staticSeries(
        "2026 website",
        visitsOf("2026").filter(row => row.channel === "Web"),
        { aggregation: "none", tooltip: describe }
    )
];

export default {
    "No tooltip text": () => (
        <HoverOnLoad>
            <Demo
                hint="Without a tooltip text, pointing at a point shows its amount. The fourth point is open; point at the others to see theirs."
                series={() => [staticSeries("2026", visitsOf("2026"))]}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    ),
    "Tooltip text from an expression": () => (
        <HoverOnLoad>
            <Demo
                hint="The tooltip text is an expression that runs for each object, and each point here is one object. The fourth point is open; point at the others to see theirs."
                series={web}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    ),
    "Points that add up objects": () => (
        <HoverOnLoad>
            <Demo
                hint="When a point adds up several objects (here the two channels), its tooltip shows the amount, not the text, even though the series has a tooltip text."
                series={() => [staticSeries("2026", visitsOf("2026"), { tooltip: describe })]}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    )
};
