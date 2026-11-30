import { Big } from "big.js";
import { ListAttributeValue, ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import {
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    obj
} from "@mendix/widget-plugin-test-utils";
import { LineChart } from "../src/LineChart";
import type { LineChartContainerProps, LinesType } from "../typings/LineChartProps";

const CHART_WIDTH = 600;

type Point = [x: number, y: number];

// The chart can render more than once, so each attribute answers per data item, not per call.
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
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
            points.map(([x]) => new Big(x))
        ),
        staticYAttribute: attribute(
            items,
            points.map(([, y]) => new Big(y))
        ),
        aggregationType: "none",
        interpolation: "linear",
        lineStyle: "lineWithMarkers",
        customSeriesOptions: "",
        ...patch
    };
}

function chartProps(lines: LinesType[], patch: Partial<LineChartContainerProps> = {}): LineChartContainerProps {
    return {
        name: "lineChart1",
        class: "",
        lines,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: false,
        gridLines: "none",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 300,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
        ...patch
    };
}

async function renderChart(props: LineChartContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <LineChart {...props} />
        </div>
    );
    await expect.poll(() => path(screen)).toBeTruthy();
    return screen;
}

function path(screen: RenderResult): SVGPathElement | null {
    return screen.container.querySelector<SVGPathElement>(".scatterlayer .js-line");
}

function markers(screen: RenderResult): SVGPathElement[] {
    return Array.from(screen.container.querySelectorAll<SVGPathElement>(".scatterlayer .points .point"));
}

function centers(elements: Element[]): DOMPoint[] {
    return elements.map(el => {
        const r = el.getBoundingClientRect();
        return new DOMPoint(r.x + r.width / 2, r.y + r.height / 2);
    });
}

// Largest vertical gap, in pixels, between the drawn line and straight segments through the points.
function bendFromStraight(drawn: SVGPathElement, points: DOMPoint[]): number {
    const toScreen = drawn.getScreenCTM()!;
    const length = drawn.getTotalLength();
    let bend = 0;
    for (let at = 0; at <= length; at += 1) {
        const p = drawn.getPointAtLength(at).matrixTransform(toScreen);
        const after = points.findIndex(point => point.x > p.x);
        const i = after === -1 ? points.length - 1 : Math.max(after, 1);
        const [start, end] = [points[i - 1], points[i]];
        const chordY = start.y + ((end.y - start.y) * (p.x - start.x)) / (end.x - start.x);
        bend = Math.max(bend, Math.abs(p.y - chordY));
    }
    return bend;
}

describe("LineChart", () => {
    test("draws each point at its value and joins the points with a line", async () => {
        const screen = await renderChart(
            chartProps([
                line("Sales", [
                    [0, 10],
                    [1, 20],
                    [2, 5]
                ])
            ])
        );

        const [a, b, c] = centers(markers(screen));
        expect((a.y - b.y) / (c.y - a.y)).toBeCloseTo(10 / 5, 1);
        expect(c.x - b.x).toBeCloseTo(b.x - a.x, 0);

        const drawn = path(screen)!.getBoundingClientRect();
        expect(drawn.left).toBeCloseTo(a.x, 0);
        expect(drawn.right).toBeCloseTo(c.x, 0);
        expect(drawn.top).toBeCloseTo(b.y, 0);
        expect(drawn.bottom).toBeCloseTo(c.y, 0);
    });

    test("draws markers on the points only when the line style has markers", async () => {
        const points: Point[] = [
            [0, 10],
            [1, 20],
            [2, 5]
        ];
        const screen = await renderChart(
            chartProps([line("Plain", points, { lineStyle: "line" }), line("Marked", points)])
        );

        const [plain, marked] = Array.from(screen.container.querySelectorAll(".scatterlayer .trace"));
        expect(plain.querySelectorAll(".points .point")).toHaveLength(0);
        expect(marked.querySelectorAll(".points .point")).toHaveLength(3);
    });

    test("paints the line and markers in the line colors", async () => {
        const screen = await renderChart(
            chartProps([
                line(
                    "Sales",
                    [
                        [0, 10],
                        [1, 20]
                    ],
                    {
                        staticLineColor: listExpression(() => "rgb(255, 0, 0)"),
                        staticMarkerColor: listExpression(() => "rgb(0, 0, 255)")
                    }
                )
            ])
        );

        expect(getComputedStyle(path(screen)!).stroke).toBe("rgb(255, 0, 0)");
        expect(markers(screen).map(m => getComputedStyle(m).fill)).toEqual(["rgb(0, 0, 255)", "rgb(0, 0, 255)"]);
    });

    test("bends the line between points with spline interpolation and keeps it straight with linear", async () => {
        const points: Point[] = [
            [0, 0],
            [1, 10],
            [2, 0],
            [3, 10]
        ];
        const screen = await renderChart(
            chartProps([line("Linear", points), line("Spline", points, { interpolation: "spline" })])
        );

        const [linear, spline] = Array.from(screen.container.querySelectorAll(".scatterlayer .trace"));
        const bend = (trace: Element): number =>
            bendFromStraight(
                trace.querySelector<SVGPathElement>(".js-line")!,
                centers(Array.from(trace.querySelectorAll(".points .point")))
            );
        expect(bend(linear)).toBeLessThan(1);
        expect(bend(spline)).toBeGreaterThan(5);
    });

    test("hides a line when its legend entry is clicked", async () => {
        const points: Point[] = [
            [0, 10],
            [1, 20]
        ];
        const screen = await renderChart(
            chartProps([line("2025", points), line("2026", points)], { showLegend: true })
        );
        const traces = (): number => screen.container.querySelectorAll(".scatterlayer .trace").length;
        expect(traces()).toBe(2);

        // A transparent toggle covers each legend entry and takes the click, as in an app.
        const entry = screen.getByText("2025").element().closest(".traces")!;
        await page.elementLocator(entry.querySelector(".legendtoggle")!).click();

        await expect.poll(traces).toBe(1);
    });
});
