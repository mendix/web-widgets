import { Big } from "big.js";
import { ListActionValue, ListAttributeValue, ListExpressionValue, ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import {
    actionValue,
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    obj
} from "@mendix/widget-plugin-test-utils";
import { PieChart } from "../src/PieChart";
import type { PieChartContainerProps } from "../typings/PieChartProps";

const CHART_WIDTH = 600;

type Slice = { name: string; value: number; color: string };

const RED = "rgb(255, 0, 0)";
const GREEN = "rgb(0, 128, 0)";
const BLUE = "rgb(0, 0, 255)";
const ORANGE = "rgb(255, 165, 0)";

// The chart can render more than once, so each value answers per data item, not per call.
function attribute(items: ObjectItem[], values: number[]): ListAttributeValue<Big> {
    const attr = new ListAttributeValueBuilder<Big>().build();
    attr.get = item => new EditableValueBuilder<Big>().withValue(new Big(values[items.indexOf(item)])).build();
    return attr;
}

function expression(items: ObjectItem[], values: string[]): ListExpressionValue<string> {
    return { get: item => dynamic.available(values[items.indexOf(item)]) };
}

function chartProps(
    slices: Slice[],
    patch: Partial<PieChartContainerProps> = {}
): [PieChartContainerProps, ObjectItem[]] {
    const items = slices.map(slice => obj(slice.name));
    const props: PieChartContainerProps = {
        name: "pieChart1",
        class: "",
        seriesDataSource: list(items),
        seriesName: expression(
            items,
            slices.map(slice => slice.name)
        ),
        seriesValueAttribute: attribute(
            items,
            slices.map(slice => slice.value)
        ),
        seriesColorAttribute: expression(
            items,
            slices.map(slice => slice.color)
        ),
        seriesSortOrder: "asc",
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: false,
        holeRadius: 0,
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 400,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
        customSeriesOptions: "",
        ...patch
    };
    return [props, items];
}

async function renderChart(props: PieChartContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <PieChart {...props} />
        </div>
    );
    await expect.poll(() => slices(screen).length).toBeGreaterThan(0);
    return screen;
}

function slices(screen: RenderResult): SVGPathElement[] {
    return Array.from(screen.container.querySelectorAll<SVGPathElement>(".pielayer .slice path.surface"));
}

function sliceWithColor(screen: RenderResult, color: string): SVGPathElement | undefined {
    return slices(screen).find(slice => getComputedStyle(slice).fill === color);
}

// The circle the slices cover together, in page coordinates.
function circle(screen: RenderResult): { x: number; y: number; r: number } {
    const boxes = slices(screen).map(slice => slice.getBoundingClientRect());
    const left = Math.min(...boxes.map(b => b.left));
    const right = Math.max(...boxes.map(b => b.right));
    const top = Math.min(...boxes.map(b => b.top));
    const bottom = Math.max(...boxes.map(b => b.bottom));
    return { x: (left + right) / 2, y: (top + bottom) / 2, r: (right - left) / 2 };
}

function covers(slice: SVGPathElement, x: number, y: number): boolean {
    const point = new DOMPoint(x, y).matrixTransform(slice.getScreenCTM()!.inverse());
    return slice.isPointInFill(point);
}

// Points on a ring around the center, one per degree, that fall inside the slice.
function ringPoints(screen: RenderResult, slice: SVGPathElement, radius = 0.6): Array<{ x: number; y: number }> {
    const { x, y, r } = circle(screen);
    const points = [];
    for (let degree = 0; degree < 360; degree++) {
        const angle = (degree * Math.PI) / 180;
        const point = { x: x + Math.cos(angle) * r * radius, y: y + Math.sin(angle) * r * radius };
        if (covers(slice, point.x, point.y)) {
            points.push(point);
        }
    }
    return points;
}

function degrees(screen: RenderResult, color: string): number {
    const slice = sliceWithColor(screen, color);
    return slice ? ringPoints(screen, slice).length : 0;
}

// One sample per degree, so a slice may be off by a degree at either edge.
function expectDegrees(actual: number, expected: number): void {
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(2);
}

describe("PieChart", () => {
    test("gives each slice an angle proportional to its value", async () => {
        const [props] = chartProps([
            { name: "Apples", value: 10, color: RED },
            { name: "Pears", value: 20, color: GREEN },
            { name: "Plums", value: 30, color: BLUE },
            { name: "Kiwis", value: 40, color: ORANGE }
        ]);
        const screen = await renderChart(props);

        expect(slices(screen)).toHaveLength(4);
        expectDegrees(degrees(screen, RED), 36);
        expectDegrees(degrees(screen, GREEN), 72);
        expectDegrees(degrees(screen, BLUE), 108);
        expectDegrees(degrees(screen, ORANGE), 144);
    });

    test("leaves a hole as wide as the hole radius in a doughnut", async () => {
        const [props] = chartProps(
            [
                { name: "Apples", value: 1, color: RED },
                { name: "Pears", value: 1, color: GREEN }
            ],
            { holeRadius: 40 }
        );
        const screen = await renderChart(props);
        const { x, y, r } = circle(screen);
        const coveredDiagonals = (radius: number): number =>
            [45, 135, 225, 315].filter(degree => {
                const angle = (degree * Math.PI) / 180;
                const px = x + Math.cos(angle) * r * radius;
                const py = y + Math.sin(angle) * r * radius;
                return slices(screen).some(slice => covers(slice, px, py));
            }).length;

        expect(coveredDiagonals(0.37)).toBe(0);
        expect(coveredDiagonals(0.43)).toBe(4);
    });

    test("fills the middle of a pie", async () => {
        const [props] = chartProps([
            { name: "Apples", value: 1, color: RED },
            { name: "Pears", value: 1, color: GREEN }
        ]);
        const screen = await renderChart(props);
        const { x, y, r } = circle(screen);

        expect(slices(screen).some(slice => covers(slice, x + r * 0.05, y + r * 0.05))).toBe(true);
    });

    test("hides a slice when its legend entry is clicked and shares the circle among the rest", async () => {
        const [props] = chartProps(
            [
                { name: "Apples", value: 10, color: RED },
                { name: "Pears", value: 30, color: GREEN },
                { name: "Plums", value: 10, color: BLUE }
            ],
            { showLegend: true }
        );
        const screen = await renderChart(props);
        expectDegrees(degrees(screen, GREEN), 216);

        // A transparent toggle covers each legend entry and takes the click, as in an app.
        const entry = screen.getByText("Apples").element().closest(".traces")!;
        await page.elementLocator(entry.querySelector(".legendtoggle")!).click();

        await expect.poll(() => slices(screen).length).toBe(2);
        expect(sliceWithColor(screen, RED)).toBeUndefined();
        expectDegrees(degrees(screen, GREEN), 270);
        expectDegrees(degrees(screen, BLUE), 90);
    });

    test("runs the click action of the item whose slice is clicked", async () => {
        const [props, items] = chartProps([
            { name: "Apples", value: 10, color: RED },
            { name: "Pears", value: 20, color: GREEN },
            { name: "Plums", value: 30, color: BLUE }
        ]);
        const actions = items.map(() => actionValue());
        const onClickAction = { get: (item: ObjectItem) => actions[items.indexOf(item)] } as ListActionValue;
        const screen = await renderChart({ ...props, onClickAction });

        const apples = sliceWithColor(screen, RED)!;
        const points = ringPoints(screen, apples);
        const target = points[Math.floor(points.length / 2)];
        const box = apples.getBoundingClientRect();
        await page.elementLocator(apples).click({ position: { x: target.x - box.left, y: target.y - box.top } });

        await expect.poll(() => actions[0].execute).toHaveBeenCalledTimes(1);
        expect(actions[1].execute).not.toHaveBeenCalled();
        expect(actions[2].execute).not.toHaveBeenCalled();
    });
});
