import { Big } from "big.js";
import { ListAttributeValue, ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { EditableValueBuilder, list, ListAttributeValueBuilder, obj } from "@mendix/widget-plugin-test-utils";
import { HeatMap } from "../src/HeatMap";
import type { HeatMapContainerProps } from "../typings/HeatMapProps";

const CHART_WIDTH = 600;
const BLUE = "rgb(0, 0, 255)";
const RED = "rgb(255, 0, 0)";

type Cell = [x: string, y: string, value: number];
type Rgb = [r: number, g: number, b: number, a: number];

// The chart can render more than once, so each attribute answers per data item, not per call.
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

function chartProps(cells: Cell[], patch: Partial<HeatMapContainerProps> = {}): HeatMapContainerProps {
    const items = cells.map((_, i) => obj(`cell-${i}`));
    return {
        name: "heatMap1",
        class: "",
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        seriesDataSource: list(items),
        seriesValueAttribute: attribute(
            items,
            cells.map(([, , value]) => new Big(value))
        ),
        horizontalAxisAttribute: attribute(
            items,
            cells.map(([x]) => x)
        ),
        verticalAxisAttribute: attribute(
            items,
            cells.map(([, y]) => y)
        ),
        horizontalSortOrder: "asc",
        verticalSortOrder: "asc",
        showScale: false,
        gridLines: "none",
        scaleColors: [
            { valuePercentage: 0, colour: BLUE },
            { valuePercentage: 100, colour: RED }
        ],
        smoothColor: false,
        showValues: false,
        valuesColor: "",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 300,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
        customSeriesOptions: "",
        ...patch
    };
}

function sortAttribute(props: HeatMapContainerProps, values: number[]): ListAttributeValue<Big> {
    return attribute(
        props.seriesDataSource.items!,
        values.map(value => new Big(value))
    );
}

async function renderChart(props: HeatMapContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <HeatMap {...props} />
        </div>
    );
    await expect.poll(() => heatmapImage(screen)).toBeTruthy();
    return screen;
}

// Plotly paints all cells into one image.
function heatmapImage(screen: RenderResult): SVGImageElement | null {
    return screen.container.querySelector<SVGImageElement>(".hm image");
}

function center(element: Element): { x: number; y: number } {
    const rect = element.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

function ticks(screen: RenderResult, axis: "x" | "y"): Array<{ label: string; x: number; y: number }> {
    return Array.from(screen.container.querySelectorAll(`.${axis}tick text`)).map(text => ({
        label: text.textContent!,
        ...center(text)
    }));
}

// The cell color at the crossing of the x and y labels, read from the painted image.
async function cellColor(screen: RenderResult, x: string, y: string): Promise<Rgb> {
    const image = heatmapImage(screen)!;
    const bitmap = new Image();
    bitmap.src = image.href.baseVal;
    await bitmap.decode();
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.naturalWidth;
    canvas.height = bitmap.naturalHeight;
    const context = canvas.getContext("2d")!;
    context.drawImage(bitmap, 0, 0);

    const rect = image.getBoundingClientRect();
    const column = ticks(screen, "x").find(tick => tick.label === x)!;
    const row = ticks(screen, "y").find(tick => tick.label === y)!;
    const px = Math.floor(((column.x - rect.x) / rect.width) * canvas.width);
    const py = Math.floor(((row.y - rect.y) / rect.height) * canvas.height);
    return Array.from(context.getImageData(px, py, 1, 1).data) as Rgb;
}

describe("HeatMap", () => {
    test("draws a cell per x and y combination, colored along the scale by its value", async () => {
        const screen = await renderChart(
            chartProps([
                ["Mon", "AM", 0],
                ["Tue", "AM", 10],
                ["Mon", "PM", 5],
                ["Tue", "PM", 2.5]
            ])
        );

        expect(await cellColor(screen, "Mon", "AM")).toEqual([0, 0, 255, 255]);
        expect(await cellColor(screen, "Tue", "AM")).toEqual([255, 0, 0, 255]);
        const [halfRed, , halfBlue] = await cellColor(screen, "Mon", "PM");
        expect(halfRed).toBeCloseTo(127.5, -1);
        expect(halfBlue).toBeCloseTo(127.5, -1);
        const [quarterRed, , quarterBlue] = await cellColor(screen, "Tue", "PM");
        expect(quarterRed).toBeCloseTo(63.75, -1);
        expect(quarterBlue).toBeCloseTo(191.25, -1);
    });

    test("leaves the cell of a missing combination empty", async () => {
        const screen = await renderChart(
            chartProps([
                ["Mon", "AM", 0],
                ["Tue", "AM", 10],
                ["Mon", "PM", 10]
            ])
        );

        const [, , , alpha] = await cellColor(screen, "Tue", "PM");
        expect(alpha).toBe(0);
        expect(await cellColor(screen, "Tue", "AM")).toEqual([255, 0, 0, 255]);
    });

    test("orders the axes by their sort attributes", async () => {
        const cells: Cell[] = [
            ["Mon", "Morning", 0],
            ["Tue", "Morning", 10],
            ["Wed", "Morning", 0],
            ["Mon", "Evening", 0],
            ["Tue", "Evening", 0],
            ["Wed", "Evening", 0]
        ];
        const props = chartProps(cells, { horizontalSortOrder: "desc", verticalSortOrder: "asc" });
        props.horizontalSortAttribute = sortAttribute(props, [1, 2, 3, 1, 2, 3]);
        props.verticalSortAttribute = sortAttribute(props, [1, 1, 1, 2, 2, 2]);
        const screen = await renderChart(props);

        const columns = ticks(screen, "x").sort((a, b) => a.x - b.x);
        expect(columns.map(tick => tick.label)).toEqual(["Wed", "Tue", "Mon"]);
        // Ascending goes up the y axis, away from the origin.
        const rows = ticks(screen, "y").sort((a, b) => b.y - a.y);
        expect(rows.map(tick => tick.label)).toEqual(["Morning", "Evening"]);
        expect(await cellColor(screen, "Tue", "Morning")).toEqual([255, 0, 0, 255]);
        expect(await cellColor(screen, "Wed", "Morning")).toEqual([0, 0, 255, 255]);
    });

    test("writes each value on its cell, in the values color, when values are shown", async () => {
        const cells: Cell[] = [
            ["Mon", "AM", 1],
            ["Tue", "AM", 2],
            ["Mon", "PM", 3],
            ["Tue", "PM", 4]
        ];
        const hidden = await renderChart(chartProps(cells));
        expect(hidden.container.querySelectorAll(".annotation-text")).toHaveLength(0);
        await hidden.unmount();

        const screen = await renderChart(chartProps(cells, { showValues: true, valuesColor: "rgb(0, 128, 0)" }));

        const columns = ticks(screen, "x");
        const rows = ticks(screen, "y");
        for (const [x, y, value] of cells) {
            const label = screen.getByText(String(value), { exact: true }).element();
            const position = center(label);
            expect(position.x).toBeCloseTo(columns.find(tick => tick.label === x)!.x, -1);
            expect(position.y).toBeCloseTo(rows.find(tick => tick.label === y)!.y, -1);
            expect(getComputedStyle(label).fill).toBe("rgb(0, 128, 0)");
        }
    });
});
