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
import { BarChart } from "../src/BarChart";
import type { BarChartContainerProps, SeriesType } from "../typings/BarChartProps";

const CHART_WIDTH = 600;

type Point = [category: string, amount: number];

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
            points.map(([, amount]) => new Big(amount))
        ),
        staticYAttribute: attribute(
            items,
            points.map(([category]) => category)
        ),
        aggregationType: "sum",
        customSeriesOptions: "",
        ...patch
    };
}

function chartProps(seriesList: SeriesType[], patch: Partial<BarChartContainerProps> = {}): BarChartContainerProps {
    return {
        name: "barChart1",
        class: "",
        series: seriesList,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        barmode: "group",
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

async function renderChart(props: BarChartContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <BarChart {...props} />
        </div>
    );
    await expect.poll(() => bars(screen).length).toBeGreaterThan(0);
    return screen;
}

// Plotly draws each bar as a path inside the bar layer, in the order of the categories.
function bars(screen: RenderResult): SVGPathElement[] {
    return Array.from(screen.container.querySelectorAll<SVGPathElement>(".barlayer .point path"));
}

function lengths(screen: RenderResult): number[] {
    return bars(screen).map(bar => bar.getBoundingClientRect().width);
}

describe("BarChart", () => {
    test("draws one horizontal bar per category, as long as its value", async () => {
        const screen = await renderChart(
            chartProps([
                series("Sales", [
                    ["Apples", 10],
                    ["Pears", 20],
                    ["Plums", 5]
                ])
            ])
        );

        const [apples, pears, plums] = lengths(screen);
        expect(bars(screen)).toHaveLength(3);
        expect(pears / apples).toBeCloseTo(2, 1);
        expect(plums / apples).toBeCloseTo(0.5, 1);
    });

    test("adds up the values of bars in the same category", async () => {
        const screen = await renderChart(
            chartProps([
                series("Sales", [
                    ["Apples", 10],
                    ["Pears", 14],
                    ["Apples", 6]
                ])
            ])
        );

        const [apples, pears] = lengths(screen);
        expect(bars(screen)).toHaveLength(2);
        expect(apples / pears).toBeCloseTo(16 / 14, 1);
    });

    test("fills the width of its container and follows it when it changes", async () => {
        const screen = await renderChart(chartProps([series("Sales", [["Apples", 10]])]));
        const chart = (): DOMRect => screen.container.querySelector(".main-svg")!.getBoundingClientRect();
        expect(chart().width).toBeCloseTo(CHART_WIDTH, 0);

        (screen.container.firstElementChild as HTMLElement).style.width = "400px";

        await expect.poll(() => chart().width).toBeCloseTo(400, 0);
    });

    test("colors the bars with the bar color", async () => {
        const screen = await renderChart(
            chartProps([series("Sales", [["Apples", 10]], { staticBarColor: listExpression(() => "rgb(255, 0, 0)") })])
        );

        expect(getComputedStyle(bars(screen)[0]).fill).toBe("rgb(255, 0, 0)");
    });

    test("hides a series when its legend entry is clicked", async () => {
        const screen = await renderChart(
            chartProps([series("2025", [["Apples", 10]]), series("2026", [["Apples", 12]])], { showLegend: true })
        );
        expect(bars(screen)).toHaveLength(2);

        // A transparent toggle covers each legend entry and takes the click, as in an app.
        const entry = screen.getByText("2025").element().closest(".traces")!;
        await page.elementLocator(entry.querySelector(".legendtoggle")!).click();

        await expect.poll(() => bars(screen).length).toBe(1);
    });
});
