import { Big } from "big.js";
import { ListAttributeValue, ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { dynamic, EditableValueBuilder, list, ListAttributeValueBuilder, obj } from "@mendix/widget-plugin-test-utils";
import { BubbleChart } from "../src/BubbleChart";
import type { BubbleChartContainerProps, LinesType } from "../typings/BubbleChartProps";

const CHART_WIDTH = 600;
const CHART_HEIGHT = 300;

type Bubble = [x: number, y: number, size: number];

// The chart can render more than once, so each attribute answers per data item, not per call.
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

function line(name: string, bubbles: Bubble[], patch: Partial<LinesType> = {}): LinesType {
    const items = bubbles.map((_, i) => obj(`${name}-${i}`));
    return {
        dataSet: "static",
        staticDataSource: list(items),
        staticName: dynamic.available(name),
        staticXAttribute: attribute(
            items,
            bubbles.map(([x]) => new Big(x))
        ),
        staticYAttribute: attribute(
            items,
            bubbles.map(([, y]) => new Big(y))
        ),
        staticSizeAttribute: attribute(
            items,
            bubbles.map(([, , size]) => new Big(size))
        ),
        aggregationType: "none",
        autosize: true,
        sizeref: 10,
        customSeriesOptions: "",
        ...patch
    };
}

function chartProps(lines: LinesType[], patch: Partial<BubbleChartContainerProps> = {}): BubbleChartContainerProps {
    return {
        name: "bubbleChart1",
        class: "",
        lines,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: false,
        gridLines: "none",
        widthUnit: "pixels",
        width: CHART_WIDTH,
        heightUnit: "pixels",
        height: CHART_HEIGHT,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
        ...patch
    };
}

async function renderChart(props: BubbleChartContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <BubbleChart {...props} />
        </div>
    );
    await expect.poll(() => bubbles(screen).length).toBeGreaterThan(0);
    return screen;
}

// Plotly draws each bubble as a path inside the scatter layer, in the order of the data items.
function bubbles(screen: RenderResult): SVGPathElement[] {
    return Array.from(screen.container.querySelectorAll<SVGPathElement>(".scatterlayer .point"));
}

function diameters(screen: RenderResult): number[] {
    return bubbles(screen).map(bubble => bubble.getBoundingClientRect().width);
}

describe("BubbleChart", () => {
    test("draws each bubble with a diameter that follows its size value", async () => {
        const screen = await renderChart(
            chartProps([
                line("Sales", [
                    [1, 1, 10],
                    [2, 2, 20],
                    [3, 3, 40]
                ])
            ])
        );

        const [small, medium, large] = diameters(screen);
        expect(bubbles(screen)).toHaveLength(3);
        expect(medium / small).toBeCloseTo(2, 1);
        expect(large / small).toBeCloseTo(4, 1);
    });

    test("with auto scale, draws the largest bubble the same size whatever the size values are", async () => {
        const few = await renderChart(chartProps([line("Few", [[1, 1, 2]])]));
        const fewDiameter = diameters(few)[0];
        await few.unmount();

        const many = await renderChart(chartProps([line("Many", [[1, 1, 2000]])]));

        expect(diameters(many)[0]).toBeCloseTo(fewDiameter, 0);
    });

    test("with auto scale off, draws a bubble the size value times the scale factor percentage, in pixels", async () => {
        const screen = await renderChart(
            chartProps([
                line(
                    "Sales",
                    [
                        [1, 1, 40],
                        [2, 2, 80]
                    ],
                    { autosize: false, sizeref: 50 }
                )
            ])
        );

        const [first, second] = diameters(screen);
        expect(first).toBeCloseTo(20, 0);
        expect(second).toBeCloseTo(40, 0);
    });

    test("fills the width of its container and follows it when it changes", async () => {
        const screen = await renderChart(
            chartProps([line("Sales", [[1, 1, 10]])], { widthUnit: "percentage", width: 100 })
        );
        const chart = (): DOMRect => screen.container.querySelector(".main-svg")!.getBoundingClientRect();
        expect(chart().width).toBeCloseTo(CHART_WIDTH, 0);

        (screen.container.firstElementChild as HTMLElement).style.width = "400px";

        await expect.poll(() => chart().width).toBeCloseTo(400, 0);
    });

    // Auto scale sizes bubbles from the width and height numbers, so 100% counts as 100 pixels.
    test.fails("with auto scale, sizes the bubbles from the drawn chart size, whatever its unit", async () => {
        const bubble: Bubble[] = [[1, 1, 10]];
        const inPixels = await renderChart(chartProps([line("Sales", bubble)]));
        const pixelDiameter = diameters(inPixels)[0];
        await inPixels.unmount();

        const inPercentage = await renderChart(
            chartProps([line("Sales", bubble)], { widthUnit: "percentage", width: 100 })
        );

        expect(inPercentage.container.querySelector(".main-svg")!.getBoundingClientRect().width).toBeCloseTo(
            CHART_WIDTH,
            0
        );
        expect(diameters(inPercentage)[0]).toBeCloseTo(pixelDiameter, 0);
    });
});
