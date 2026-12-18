import Plotly from "plotly.js-dist-min";
import { ReactElement, ReactNode, useEffect, useRef } from "react";
import { companiesIn, Demo, describe, staticLine } from "../../bubbleChart";

// The chart library has the call, but its type declarations do not list it.
const { Fx } = Plotly as unknown as {
    Fx: { hover(root: HTMLElement, points: Array<{ curveNumber: number; pointNumber: number }>): void };
};

/** Hovers a bubble of the real chart by Plotly's own call, so the tooltip is open without moving the mouse. */
function HoverOnLoad({ children }: { children: ReactNode }): ReactElement {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let tries = 0;
        const timer = setInterval(() => {
            const plot = hostRef.current?.querySelector<HTMLElement>(".js-plotly-plot");
            if (plot && plot.querySelector(".scatterlayer .point")) {
                Fx.hover(plot, [{ curveNumber: 0, pointNumber: 2 }]);
                clearInterval(timer);
            } else if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, []);
    return <div ref={hostRef}>{children}</div>;
}

export default {
    "No tooltip text": () => (
        <Demo
            hint="Without a tooltip text the widget turns the tooltip off, so pointing at a bubble shows nothing. Add a tooltip text to the line to get one."
            lines={() => [staticLine("Europe", companiesIn("Europe"))]}
            patch={{ showLegend: false }}
        />
    ),
    "Tooltip text from an expression": () => (
        <HoverOnLoad>
            <Demo
                hint="The tooltip text is an expression that runs for each object, and each bubble here is one object. The third bubble is open; point at the others to see theirs."
                lines={() => [staticLine("Europe", companiesIn("Europe"), { tooltip: describe })]}
                patch={{ showLegend: false }}
            />
        </HoverOnLoad>
    )
};
