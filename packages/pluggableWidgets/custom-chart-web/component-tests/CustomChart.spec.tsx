import { EditableValue } from "mendix";
import { ReactElement } from "react";
import { describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { actionValue, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import CustomChart from "../src/CustomChart";
import type { CustomChartContainerProps } from "../typings/CustomChartProps";

const CHART_WIDTH = 600;

function chartProps(patch: Partial<CustomChartContainerProps> = {}): CustomChartContainerProps {
    return {
        name: "customChart1",
        class: "",
        dataStatic: "",
        sampleData: "",
        showPlaygroundSlot: false,
        layoutStatic: "",
        sampleLayout: "",
        configurationOptions: "",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 300,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 0,
        OverflowY: "auto",
        ...patch
    };
}

function stringValue(value: string): EditableValue<string> {
    return new EditableValueBuilder<string>().withValue(value).build();
}

function chart(props: CustomChartContainerProps, width = CHART_WIDTH): ReactElement {
    return (
        <div style={{ width }}>
            <CustomChart {...props} />
        </div>
    );
}

// Plotly draws each bar as a path inside the bar layer, in the order of the points.
function bars(screen: RenderResult): SVGPathElement[] {
    return Array.from(screen.container.querySelectorAll<SVGPathElement>(".barlayer .point path"));
}

function heights(screen: RenderResult): number[] {
    return bars(screen).map(bar => bar.getBoundingClientRect().height);
}

async function renderChart(props: CustomChartContainerProps, width = CHART_WIDTH): Promise<RenderResult> {
    const screen = await render(chart(props, width));
    await expect.poll(() => bars(screen).length).toBeGreaterThan(0);
    return screen;
}

describe("CustomChart", () => {
    test("draws the attribute's data with the style of the static trace", async () => {
        const screen = await renderChart(
            chartProps({
                dataStatic: JSON.stringify([{ type: "bar", marker: { color: "rgb(255, 0, 0)" } }]),
                dataAttribute: stringValue(JSON.stringify([{ x: ["Apples", "Pears", "Plums"], y: [10, 20, 5] }]))
            })
        );

        const [apples, pears, plums] = heights(screen);
        expect(bars(screen)).toHaveLength(3);
        expect(pears / apples).toBeCloseTo(2, 1);
        expect(plums / apples).toBeCloseTo(0.5, 1);
        expect(bars(screen).map(bar => getComputedStyle(bar).fill)).toEqual(Array(3).fill("rgb(255, 0, 0)"));
    });

    test("shows the title from the layout", async () => {
        const screen = await renderChart(
            chartProps({
                dataStatic: JSON.stringify([{ type: "bar", x: ["Apples"], y: [10] }]),
                layoutStatic: JSON.stringify({ title: { text: "Fruit sales" } })
            })
        );

        await expect.element(screen.getByText("Fruit sales")).toBeVisible();
    });

    test("fills its container and follows it when it resizes", async () => {
        const screen = await renderChart(
            chartProps({ dataStatic: JSON.stringify([{ type: "bar", x: ["A"], y: [1] }]) })
        );
        const svg = (): DOMRect => screen.container.querySelector(".main-svg")!.getBoundingClientRect();
        await expect.poll(() => svg().width).toBeCloseTo(CHART_WIDTH, 0);
        expect(svg().height).toBeCloseTo(300, 0);

        (screen.container.firstElementChild as HTMLElement).style.width = "400px";

        await expect.poll(() => svg().width).toBeCloseTo(400, 0);
        expect(svg().height).toBeCloseTo(300, 0);
    });

    test("redraws when the data attribute gets a new value", async () => {
        const data = (y: number[]): Partial<CustomChartContainerProps> => ({
            dataStatic: JSON.stringify([{ type: "bar" }]),
            dataAttribute: stringValue(JSON.stringify([{ x: ["Apples", "Pears"], y }]))
        });
        const screen = await renderChart(chartProps(data([10, 10])));
        await expect.poll(() => heights(screen)[1] / heights(screen)[0]).toBeCloseTo(1, 1);

        await screen.rerender(chart(chartProps(data([10, 30]))));

        await expect.poll(() => heights(screen)[1] / heights(screen)[0]).toBeCloseTo(3, 1);
    });

    test("writes the clicked point to the event data attribute and runs the click action", async () => {
        const eventDataAttribute = stringValue("");
        const onClick = actionValue();
        const screen = await renderChart(
            chartProps({
                dataStatic: JSON.stringify([{ type: "bar", x: ["Apples", "Pears", "Plums"], y: [10, 20, 5] }]),
                eventDataAttribute,
                onClick
            }),
            1000
        );
        // Wait until the chart has measured its container (its text grows with the width). Until then a click runs
        // the action twice: the chart is drawn twice at start-up and both drawings handle clicks.
        await expect.poll(() => getComputedStyle(screen.container.querySelector(".xtick text")!).fontSize).toBe("10px");

        // Plotly takes pointer input on a transparent layer above the plot, so the click goes there.
        const pears = bars(screen)[1].getBoundingClientRect();
        const cover = screen.container.querySelector(".draglayer .nsewdrag")!;
        const box = cover.getBoundingClientRect();
        await page.elementLocator(cover).click({
            position: { x: pears.left + pears.width / 2 - box.left, y: pears.top + pears.height / 2 - box.top }
        });

        await expect.poll(() => onClick.execute).toHaveBeenCalledTimes(1);
        expect(eventDataAttribute.setValue).toHaveBeenCalledTimes(1);
        const eventData = JSON.parse(vi.mocked(eventDataAttribute.setValue).mock.calls[0][0]!);
        expect(eventData).toMatchObject({ curveNumber: 0, pointNumber: 1, x: "Pears", y: 20 });
    });
});
