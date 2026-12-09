import { ReactNode } from "react";
import { describe, expect, test } from "vitest";
import { Locator, page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { ChartWidget } from "@mendix/shared-charts/main";
import { ChartPlayground } from "../src/ChartPlayground";

const CHART_WIDTH = 600;

// The chart the playground edits: bar, line and pie charts render it in the same way.
async function renderChartWithPlayground(extra: ReactNode = null): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: CHART_WIDTH }}>
            {extra}
            <ChartWidget
                type="BarChart"
                className=""
                data={[
                    {
                        type: "bar",
                        name: "Sales",
                        x: ["Apples", "Pears"],
                        y: [10, 20],
                        dataSourceItems: [],
                        customSeriesOptions: ""
                    }
                ]}
                widthUnit="percentage"
                width={100}
                heightUnit="pixels"
                height={300}
                showLegend={false}
                xAxisLabel={undefined}
                yAxisLabel={undefined}
                gridLinesMode="none"
                customLayout=""
                customConfig=""
                layoutOptions={{}}
                configOptions={{}}
                seriesOptions={{}}
                enableThemeConfig={false}
                playground={<ChartPlayground />}
            />
        </div>
    );
    await expect.poll(() => bars(screen).length).toBe(2);
    return screen;
}

function bars(screen: RenderResult): SVGPathElement[] {
    return Array.from(screen.container.querySelectorAll<SVGPathElement>(".barlayer .point path"));
}

function chartTitle(screen: RenderResult): string | null | undefined {
    return screen.container.querySelector(".gtitle")?.textContent;
}

// The read-only editor below shows the settings from Studio Pro; the user types in the other one.
function editor(screen: RenderResult): Locator {
    return page.elementLocator(screen.container.querySelector(".widget-sidebar")!).getByRole("textbox", {
        disabled: false
    });
}

async function openEditor(screen: RenderResult): Promise<void> {
    await screen.getByRole("button", { name: "Toggle Editor" }).click();
    await expect.element(editor(screen)).toBeInViewport({ ratio: 1 });
}

async function retype(screen: RenderResult, text: string): Promise<void> {
    await userEvent.clear(editor(screen));
    await userEvent.type(editor(screen), text);
}

describe("ChartPlayground", () => {
    test("slides the editor in over the page and closes it on a click next to it", async () => {
        const screen = await renderChartWithPlayground();
        await expect.element(editor(screen)).not.toBeInViewport();

        await openEditor(screen);
        // While the editor is open, a transparent overlay covers the rest of the page and takes the click.
        await page.elementLocator(screen.container.querySelector(".widget-sidebar .overlay")!).click({
            position: { x: 100, y: 100 }
        });

        await expect.element(editor(screen)).not.toBeInViewport();
    });

    test("titles the chart as the user types, wherever the caret is", async () => {
        const screen = await renderChartWithPlayground();
        await openEditor(screen);

        await retype(screen, '{{"title": {{"text": "Fruit"}}');
        await expect.poll(() => chartTitle(screen)).toBe("Fruit");
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft} sales");

        await expect.element(editor(screen)).toHaveValue('{"title": {"text": "Fruit sales"}}');
        await expect.poll(() => chartTitle(screen)).toBe("Fruit sales");
    });

    test("flags invalid JSON and keeps the chart as it was until the JSON is valid again", async () => {
        const screen = await renderChartWithPlayground();
        await openEditor(screen);
        await retype(screen, '{{"title": {{"text": "Fruit"}}');
        await expect.poll(() => chartTitle(screen)).toBe("Fruit");

        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}x");

        await expect.element(screen.getByRole("alert")).toBeVisible();
        expect(chartTitle(screen)).toBe("Fruit");

        await userEvent.keyboard("{Backspace}");

        await expect.element(screen.getByRole("alert")).not.toBeInTheDocument();
        expect(chartTitle(screen)).toBe("Fruit");
    });

    test("colors the bars with the trace settings typed for that trace", async () => {
        const screen = await renderChartWithPlayground();
        await openEditor(screen);

        await userEvent.selectOptions(screen.getByRole("combobox"), "Sales");
        await retype(screen, '{{"marker": {{"color": "rgb(255, 0, 0)"}}');

        await expect
            .poll(() => bars(screen).map(bar => getComputedStyle(bar).fill))
            .toEqual(["rgb(255, 0, 0)", "rgb(255, 0, 0)"]);
    });

    test("shows a pasted layout from its first line", async () => {
        const layout = JSON.stringify(
            {
                title: { text: "Pasted" },
                ...Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`meta${i}`, i]))
            },
            null,
            2
        );
        const screen = await renderChartWithPlayground(<textarea aria-label="Copied layout" defaultValue={layout} />);
        await screen.getByRole("textbox", { name: "Copied layout" }).click();
        await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
        await userEvent.copy();
        await openEditor(screen);

        await editor(screen).click();
        await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}");
        await userEvent.paste();

        await expect.poll(() => chartTitle(screen)).toBe("Pasted");
        const textarea = editor(screen).element() as HTMLTextAreaElement;
        const scroller = textarea.closest(".widget-charts-playground-code-editor")!;
        expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
        await expect.poll(() => scroller.scrollTop).toBe(0);
        expect(textarea.selectionStart).toBe(0);
        expect(textarea.selectionEnd).toBe(0);
    });
});
