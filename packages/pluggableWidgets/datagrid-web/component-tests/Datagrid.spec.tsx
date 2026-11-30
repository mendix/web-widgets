import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { ListValueBuilder } from "@mendix/widget-plugin-test-utils";
import { column, mockContainerProps } from "../src/__tests__/test-utils";
import Datagrid from "../src/Datagrid";
import type { DatagridContainerProps } from "../typings/DatagridProps";

// Mirrors the default minWidth of src/features/columns/ColumnResizer.tsx.
const RESIZER_MIN_WIDTH = 50;
const PAGE_SIZE = 10;

async function renderGrid(props: DatagridContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 800 }}>
            <Datagrid {...props} />
        </div>
    );
    await expect.element(screen.getByRole("columnheader", { name: "Name" })).toBeVisible();
    return screen;
}

function width(screen: RenderResult, name: string): number {
    return screen.getByRole("columnheader", { name }).element().getBoundingClientRect().width;
}

function resizerOf(screen: RenderResult, name: string): ReturnType<typeof page.elementLocator> {
    return page.elementLocator(screen.getByRole("columnheader", { name }).element().querySelector(".column-resizer")!);
}

describe("Datagrid column resizing", () => {
    const resizableColumns = (): DatagridContainerProps =>
        mockContainerProps({
            columns: [column("Name", c => (c.resizable = true)), column("City", c => (c.resizable = true))]
        });

    test("dragging the resizer widens the column by the distance dragged", async () => {
        const screen = await renderGrid(resizableColumns());
        const before = width(screen, "Name");

        await dragBy(resizerOf(screen, "Name"), 80, 0);

        await expect.poll(() => width(screen, "Name")).toBeCloseTo(before + 80, 0);
    });

    test("dragging the resizer left narrows the column, but not below the minimum width", async () => {
        const screen = await renderGrid(resizableColumns());

        await dragBy(resizerOf(screen, "Name"), -1000, 0);

        await expect.poll(() => width(screen, "Name")).toBeCloseTo(RESIZER_MIN_WIDTH, 0);
    });
});

describe("Datagrid virtual scrolling", () => {
    // Two pages are loaded (the data source's limit is 20), so the grid has room to scroll within them.
    const LOADED = PAGE_SIZE * 2;

    function virtualScrollingProps(): DatagridContainerProps {
        return mockContainerProps({
            pagination: "virtualScrolling",
            pageSize: PAGE_SIZE,
            columns: [column("Name"), column("City")],
            datasource: new ListValueBuilder().withSize(LOADED).withHasMore(true).build()
        });
    }

    function grid(screen: RenderResult): HTMLElement {
        return screen.getByRole("grid").element() as HTMLElement;
    }

    function rowHeight(row: Element): number {
        return row.firstElementChild!.getBoundingClientRect().height;
    }

    // The header plus the first PAGE_SIZE rows, as rendered.
    function firstPageHeight(screen: RenderResult): number {
        const [header, ...rows] = screen.getByRole("row").elements();
        return rowHeight(header) + rows.slice(0, PAGE_SIZE).reduce((sum, row) => sum + rowHeight(row), 0);
    }

    async function renderLockedGrid(props: DatagridContainerProps): Promise<RenderResult> {
        const screen = await renderGrid(props);
        // Until the height is locked, the grid shows every row and doesn't scroll.
        await expect.poll(() => grid(screen).scrollHeight - grid(screen).clientHeight).toBeGreaterThan(0);
        return screen;
    }

    test("is as tall as the header and one page of rows", async () => {
        const screen = await renderLockedGrid(virtualScrollingProps());

        // The height is computed without the rows' 1px bottom borders, so allow one pixel per row.
        expect(Math.abs(grid(screen).clientHeight - firstPageHeight(screen))).toBeLessThanOrEqual(PAGE_SIZE + 1);
    });

    test("scrolling to the last row asks the data source for the next page", async () => {
        const props = virtualScrollingProps();
        const screen = await renderLockedGrid(props);

        grid(screen).scrollTo({ top: grid(screen).scrollHeight });

        await expect.poll(() => props.datasource.setLimit).toHaveBeenCalledWith(LOADED + PAGE_SIZE);
    });

    test("scrolling part of the way doesn't ask for more", async () => {
        const props = virtualScrollingProps();
        const screen = await renderLockedGrid(props);

        grid(screen).scrollTo({ top: 100 });
        await expect.poll(() => grid(screen).scrollTop).toBe(100);
        // The scroll event is dispatched on the next frame.
        await new Promise(requestAnimationFrame);

        expect(props.datasource.setLimit).not.toHaveBeenCalledWith(LOADED + PAGE_SIZE);
    });
});
