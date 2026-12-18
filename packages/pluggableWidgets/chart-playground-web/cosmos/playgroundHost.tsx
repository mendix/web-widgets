import { ReactElement, ReactNode, RefObject, useEffect, useRef, useState } from "react";
import { chartProps, salesOf, staticSeries } from "../../bar-chart-web/cosmos/barChart";
import { BarChart } from "../../bar-chart-web/src/BarChart";
import type { BarChartContainerProps, SeriesType } from "../../bar-chart-web/typings/BarChartProps";
import { ChartPlayground } from "../src/ChartPlayground";

export const oneSeries = (): SeriesType[] => [staticSeries("2025", salesOf("2025"))];

export const twoSeries = (): SeriesType[] => [
    staticSeries("2025", salesOf("2025")),
    staticSeries("2026", salesOf("2026"))
];

/** The chart the playground edits: the real Bar chart, with the playground widget in its playground slot. */
export function hostProps(series: SeriesType[], patch: Partial<BarChartContainerProps> = {}): BarChartContainerProps {
    return chartProps(series, { showPlaygroundSlot: true, playground: <ChartPlayground />, ...patch });
}

/** Opens the editor the way a person does, by pressing the real "Toggle Editor" button once the chart has drawn. */
function useOpenEditor(hostRef: RefObject<HTMLDivElement | null>, open: boolean): void {
    useEffect(() => {
        if (!open) {
            return;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const button = hostRef.current?.querySelector<HTMLButtonElement>(".widget-charts-playground-toggle button");
            if (button && hostRef.current?.querySelector(".barlayer .point")) {
                button.click();
                clearInterval(timer);
            } else if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [hostRef, open]);
}

export function Snippet({ children }: { children: string }): ReactElement {
    return <pre className="proto-pg-code">{children}</pre>;
}

/** A page of the catalogue: a note, and a chart with the playground widget in its slot. */
export function PlaygroundDemo({
    hint,
    series = twoSeries,
    patch,
    open = false,
    children
}: {
    hint: ReactNode;
    series?: () => SeriesType[];
    patch?: Partial<BarChartContainerProps>;
    /** Start with the editor open. */
    open?: boolean;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(series);
    const hostRef = useRef<HTMLDivElement>(null);
    useOpenEditor(hostRef, open);
    return (
        <div className="proto-pg" ref={hostRef}>
            <div className="proto-idea">{hint}</div>
            <BarChart {...hostProps(made, patch)} />
            {children}
        </div>
    );
}
