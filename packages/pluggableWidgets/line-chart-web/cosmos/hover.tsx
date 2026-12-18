import Plotly from "plotly.js-dist-min";
import { ReactElement, ReactNode, useEffect, useRef } from "react";

// The chart library has the call, but its type declarations do not list it.
const { Fx } = Plotly as unknown as {
    Fx: { hover(root: HTMLElement, points: Array<{ curveNumber: number; pointNumber: number }>): void };
};

/** Hovers a point of the real chart by Plotly's own call, so the tooltip is open without moving the mouse. */
export function HoverOnLoad({ children, point = 2 }: { children: ReactNode; point?: number }): ReactElement {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let tries = 0;
        const timer = setInterval(() => {
            const plot = hostRef.current?.querySelector<HTMLElement>(".js-plotly-plot");
            if (plot && plot.querySelector(".scatterlayer .trace")) {
                Fx.hover(plot, [{ curveNumber: 0, pointNumber: point }]);
                clearInterval(timer);
            } else if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [point]);
    return <div ref={hostRef}>{children}</div>;
}
