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
import { ColumnChart } from "../src/ColumnChart";
import type { ColumnChartContainerProps, SeriesType } from "../typings/ColumnChartProps";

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
            points.map(([category]) => category)
        ),
        staticYAttribute: attribute(
            items,
            points.map(([, amount]) => new Big(amount))
        ),
        aggregationType: "sum",
        customSeriesOptions: "",
        ...patch
    };
}

function chartProps(
    seriesList: SeriesType[],
    patch: Partial<ColumnChartContainerProps> = {}
): ColumnChartContainerProps {
    return {
        name: "columnChart1",
        class: "",
        series: seriesList,
        refreshInterval: 0,
        advancedOptions: false,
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

async function renderChart(props: ColumnChartContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            <ColumnChart {...props} />
        </div>
    );
    await expect.poll(() => columns(screen).length).toBeGreaterThan(0);
    return screen;
}

// Plotly draws each column as a path inside the bar layer, series by series, in the order of the categories.
function columns(screen: RenderResult): DOMRect[] {
    return Array.from(screen.container.querySelectorAll(".barlayer .point path")).map(column =>
        column.getBoundingClientRect()
    );
}

describe("ColumnChart", () => {
    test("draws one vertical column per category, left to right, as tall as its value", async () => {
        const screen = await renderChart(
            chartProps([
                series("Sales", [
                    ["Apples", 10],
                    ["Pears", 20],
                    ["Plums", 5]
                ])
            ])
        );

        const [apples, pears, plums] = columns(screen);
        expect(columns(screen)).toHaveLength(3);
        expect(pears.height / apples.height).toBeCloseTo(2, 1);
        expect(plums.height / apples.height).toBeCloseTo(0.5, 1);
        expect(pears.bottom).toBeCloseTo(apples.bottom, 0);
        expect(plums.bottom).toBeCloseTo(apples.bottom, 0);
        expect(apples.right).toBeLessThan(pears.left);
        expect(pears.right).toBeLessThan(plums.left);
    });

    test("adds up the values of columns in the same category", async () => {
        const screen = await renderChart(
            chartProps([
                series("Sales", [
                    ["Apples", 10],
                    ["Pears", 14],
                    ["Apples", 6]
                ])
            ])
        );

        const [apples, pears] = columns(screen);
        expect(columns(screen)).toHaveLength(2);
        expect(apples.height / pears.height).toBeCloseTo(16 / 14, 1);
    });

    test("puts the columns of each series side by side when grouped and on top of each other when stacked", async () => {
        const data = [series("2025", [["Apples", 10]]), series("2026", [["Apples", 20]])];

        const grouped = await renderChart(chartProps(data, { barmode: "group" }));
        const [first, second] = columns(grouped);
        expect(first.right).toBeLessThanOrEqual(second.left);
        expect(second.bottom).toBeCloseTo(first.bottom, 0);
        expect(second.height / first.height).toBeCloseTo(2, 1);
        await grouped.unmount();

        const stacked = await renderChart(chartProps(data, { barmode: "stack" }));
        const [lower, upper] = columns(stacked);
        expect(upper.left).toBeCloseTo(lower.left, 0);
        expect(upper.bottom).toBeCloseTo(lower.top, 0);
        expect(upper.height / lower.height).toBeCloseTo(2, 1);
    });

    test("colors the columns with the column color", async () => {
        const screen = await renderChart(
            chartProps([series("Sales", [["Apples", 10]], { staticBarColor: listExpression(() => "rgb(255, 0, 0)") })])
        );

        const column = screen.container.querySelector(".barlayer .point path")!;
        expect(getComputedStyle(column).fill).toBe("rgb(255, 0, 0)");
    });

    test("fills the width of its container and follows it when it changes", async () => {
        const screen = await renderChart(chartProps([series("Sales", [["Apples", 10]])]));
        const chart = (): DOMRect => screen.container.querySelector(".main-svg")!.getBoundingClientRect();
        expect(chart().width).toBeCloseTo(CHART_WIDTH, 0);

        (screen.container.firstElementChild as HTMLElement).style.width = "400px";

        await expect.poll(() => chart().width).toBeCloseTo(400, 0);
    });
});
