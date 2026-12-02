import { Big } from "big.js";
import { ListAttributeValue, ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import {
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    obj
} from "@mendix/widget-plugin-test-utils";
import { AreaChart } from "../src/AreaChart";
import type { AreaChartContainerProps, SeriesType } from "../typings/AreaChartProps";

const CHART_WIDTH = 600;

type Point = [x: number, y: number];

// The chart can render more than once, so each attribute answers per data item, not per call.
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

function series(name: string, points: Point[], patch: Partial<SeriesType> = {}): SeriesType {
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

function chartProps(seriesList: SeriesType[], patch: Partial<AreaChartContainerProps> = {}): AreaChartContainerProps {
    return {
        name: "areaChart1",
        class: "",
        series: seriesList,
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

async function renderChart(props: AreaChartContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <AreaChart {...props} />
        </div>
    );
    await expect.poll(() => line(screen)).toBeTruthy();
    return screen;
}

function line(screen: RenderResult): SVGPathElement | null {
    return screen.container.querySelector<SVGPathElement>(".scatterlayer .js-line");
}

function area(screen: RenderResult): SVGPathElement | null {
    return screen.container.querySelector<SVGPathElement>(".scatterlayer .js-fill");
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

function xAxisY(screen: RenderResult): number {
    return screen.container.querySelector(".zerolinelayer .yzl")!.getBoundingClientRect().y;
}

// Largest vertical gap, in pixels, between the drawn line and straight segments through the points.
function bendFromStraight(path: SVGPathElement, points: DOMPoint[]): number {
    const toScreen = path.getScreenCTM()!;
    const length = path.getTotalLength();
    let bend = 0;
    for (let at = 0; at <= length; at += 1) {
        const p = path.getPointAtLength(at).matrixTransform(toScreen);
        const after = points.findIndex(point => point.x > p.x);
        const i = after === -1 ? points.length - 1 : Math.max(after, 1);
        const [start, end] = [points[i - 1], points[i]];
        const chordY = start.y + ((end.y - start.y) * (p.x - start.x)) / (end.x - start.x);
        bend = Math.max(bend, Math.abs(p.y - chordY));
    }
    return bend;
}

describe("AreaChart", () => {
    test("draws each point at its value and fills the area under the line down to the x axis", async () => {
        const screen = await renderChart(
            chartProps([
                series("Sales", [
                    [0, 10],
                    [1, 20],
                    [2, 5]
                ])
            ])
        );

        const axis = xAxisY(screen);
        const [a, b, c] = centers(markers(screen));
        const height = (p: DOMPoint): number => axis - p.y;
        expect(height(b) / height(a)).toBeCloseTo(2, 1);
        expect(height(c) / height(a)).toBeCloseTo(0.5, 1);
        expect(c.x - b.x).toBeCloseTo(b.x - a.x, 0);

        const fill = area(screen)!.getBoundingClientRect();
        expect(fill.bottom).toBeCloseTo(axis, 0);
        expect(fill.top).toBeCloseTo(b.y, 0);
        expect(fill.left).toBeCloseTo(a.x, 0);
        expect(fill.right).toBeCloseTo(c.x, 0);
    });

    test("draws markers on the points only when the line style has markers", async () => {
        const points: Point[] = [
            [0, 10],
            [1, 20],
            [2, 5]
        ];
        const screen = await renderChart(
            chartProps([series("Plain", points, { lineStyle: "line" }), series("Marked", points)])
        );

        const [plain, marked] = Array.from(screen.container.querySelectorAll(".scatterlayer .trace"));
        expect(plain.querySelectorAll(".points .point")).toHaveLength(0);
        expect(marked.querySelectorAll(".points .point")).toHaveLength(3);
    });

    test("paints the line, markers and area in the series colors", async () => {
        const screen = await renderChart(
            chartProps([
                series(
                    "Sales",
                    [
                        [0, 10],
                        [1, 20]
                    ],
                    {
                        staticLineColor: listExpression(() => "rgb(255, 0, 0)"),
                        staticMarkerColor: listExpression(() => "rgb(0, 0, 255)"),
                        staticFillColor: listExpression(() => "rgb(0, 128, 0)")
                    }
                )
            ])
        );

        expect(getComputedStyle(line(screen)!).stroke).toBe("rgb(255, 0, 0)");
        expect(markers(screen).map(m => getComputedStyle(m).fill)).toEqual(["rgb(0, 0, 255)", "rgb(0, 0, 255)"]);
        expect(getComputedStyle(area(screen)!).fill).toBe("rgb(0, 128, 0)");
    });

    test("bends the line between points with spline interpolation and keeps it straight with linear", async () => {
        const points: Point[] = [
            [0, 0],
            [1, 10],
            [2, 0],
            [3, 10]
        ];
        const screen = await renderChart(
            chartProps([series("Linear", points), series("Spline", points, { interpolation: "spline" })])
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

    test("fills the width of its container and follows it when it changes", async () => {
        const screen = await renderChart(
            chartProps([
                series("Sales", [
                    [0, 10],
                    [1, 20]
                ])
            ])
        );
        const chart = (): DOMRect => screen.container.querySelector(".main-svg")!.getBoundingClientRect();
        expect(chart().width).toBeCloseTo(CHART_WIDTH, 0);

        (screen.container.firstElementChild as HTMLElement).style.width = "400px";

        await expect.poll(() => chart().width).toBeCloseTo(400, 0);
    });
});
