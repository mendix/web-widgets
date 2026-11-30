import { Big } from "big.js";
import { ListAttributeValue, ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { dynamic, EditableValueBuilder, list, ListAttributeValueBuilder, obj } from "@mendix/widget-plugin-test-utils";
import { TimeSeries } from "../src/TimeSeries";
import type { LinesType, TimeSeriesContainerProps } from "../typings/TimeSeriesProps";

const CHART_WIDTH = 600;
const DAY = 24 * 60 * 60 * 1000;

type Point = [date: Date, amount: number];

function day(dayOfMonth: number): Date {
    return new Date(Date.UTC(2026, 0, dayOfMonth, 12));
}

// The chart can render more than once, so each attribute answers per data item, not per call.
function attribute<T extends Date | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

function line(name: string, points: Point[], patch: Partial<LinesType> = {}): LinesType {
    const items = points.map((_, i) => obj(`${name}-${i}`));
    return {
        dataSet: "static",
        staticDataSource: list(items),
        staticName: dynamic.available(name),
        staticXAttribute: attribute(
            items,
            points.map(([date]) => date)
        ),
        staticYAttribute: attribute(
            items,
            points.map(([, amount]) => new Big(amount))
        ),
        aggregationType: "none",
        interpolation: "linear",
        lineStyle: "lineWithMarkers",
        enableFillArea: false,
        customSeriesOptions: "",
        ...patch
    };
}

function chartProps(lines: LinesType[], patch: Partial<TimeSeriesContainerProps> = {}): TimeSeriesContainerProps {
    return {
        name: "timeSeries1",
        class: "",
        lines,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: false,
        showRangeSlider: false,
        gridLines: "none",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 400,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
        yAxisRangeMode: "tozero",
        ...patch
    };
}

async function renderChart(props: TimeSeriesContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <TimeSeries {...props} />
        </div>
    );
    await expect.poll(() => markers(screen).length).toBeGreaterThan(0);
    return screen;
}

// Plotly draws each marker as a path inside the main plot's scatter layer, in the order of the data items.
function markers(screen: RenderResult): Array<{ x: number; y: number }> {
    return Array.from(screen.container.querySelectorAll(".cartesianlayer .scatterlayer .point")).map(point => {
        const rect = point.getBoundingClientRect();
        return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    });
}

function plotArea(screen: RenderResult): DOMRect {
    return screen.container.querySelector(".draglayer .nsewdrag")!.getBoundingClientRect();
}

function yTickLabels(screen: RenderResult): string[] {
    return Array.from(screen.container.querySelectorAll(".yaxislayer-above .ytick text")).map(
        text => text.textContent!
    );
}

describe("TimeSeries", () => {
    test("spaces the points along the x axis by the time between their dates", async () => {
        const screen = await renderChart(
            chartProps([
                line("Sales", [
                    [day(1), 10],
                    [day(2), 20],
                    [day(11), 15]
                ])
            ])
        );

        const [first, second, third] = markers(screen);
        expect((third.x - first.x) / (second.x - first.x)).toBeCloseTo((day(11).getTime() - day(1).getTime()) / DAY, 1);
    });

    test("starts the y axis at zero unless the range mode is auto", async () => {
        const points: Point[] = [
            [day(1), 100],
            [day(2), 120]
        ];
        const fromZero = await renderChart(chartProps([line("Sales", points)]));
        expect(yTickLabels(fromZero)).toContain("0");
        await fromZero.unmount();

        const auto = await renderChart(chartProps([line("Sales", points)], { yAxisRangeMode: "normal" }));
        expect(yTickLabels(auto)).not.toContain("0");
    });

    test("fills the area between the line and the x axis", async () => {
        const screen = await renderChart(
            chartProps([
                line(
                    "Sales",
                    [
                        [day(1), 10],
                        [day(2), 20]
                    ],
                    { enableFillArea: true, fillColor: dynamic.available("rgb(255, 0, 0)") }
                )
            ])
        );

        const fill = screen.container.querySelector<SVGPathElement>(".scatterlayer .js-fill")!;
        const area = fill.getBoundingClientRect();
        const [first, second] = markers(screen);
        expect(getComputedStyle(fill).fill).toBe("rgb(255, 0, 0)");
        expect(area.left).toBeCloseTo(first.x, 0);
        expect(area.right).toBeCloseTo(second.x, 0);
        expect(area.top).toBeCloseTo(second.y, 0);
        expect(area.bottom).toBeCloseTo(plotArea(screen).bottom, 0);
    });

    test("narrows the visible dates when the range slider's end is dragged", async () => {
        const screen = await renderChart(
            chartProps(
                [
                    line("Sales", [
                        [day(1), 10],
                        [day(11), 20],
                        [day(21), 15]
                    ])
                ],
                { showRangeSlider: true }
            )
        );
        const plot = plotArea(screen);
        const [, middle] = markers(screen);
        expect(middle.x - plot.left).toBeCloseTo(plot.width / 2, 0);
        const slider = screen.container.querySelector(".rangeslider-bg")!.getBoundingClientRect();

        const handle = screen.container.querySelector(".rangeslider-handle-max")!;
        await dragBy(page.elementLocator(handle), -slider.width / 2, 0);

        // Day 11 is now the last visible date, at the right edge of the plot.
        await expect.poll(() => markers(screen)[1].x).toBeCloseTo(plot.right, 0);
    });
});
