import { ListValue } from "mendix";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { listExpression, listWidget, ListValueBuilder, obj } from "@mendix/widget-plugin-test-utils";
import { Gallery } from "../src/Gallery";
import { mockContainerProps } from "../src/utils/mock-container-props";
import type { GalleryContainerProps } from "../typings/GalleryProps";

const ITEM_HEIGHT = 80;
const PAGE_SIZE = 8;

// Atlas breakpoints: phone below 768px, tablet up to 991px, desktop from 992px.
const breakpoints = [
    { name: "desktop", width: 1280, columns: 4 },
    { name: "tablet", width: 800, columns: 3 },
    { name: "phone", width: 500, columns: 2 }
];

function items(count: number): ListValue {
    return new ListValueBuilder()
        .withItems(Array.from({ length: count }, (_, i) => obj(String(i + 1))))
        .withHasMore(true)
        .build();
}

function galleryProps(overrides: Partial<GalleryContainerProps> = {}): GalleryContainerProps {
    return {
        ...mockContainerProps(),
        desktopItems: 4,
        tabletItems: 3,
        phoneItems: 2,
        pageSize: PAGE_SIZE,
        datasource: items(12),
        // obj("7") has the id "obj_7".
        content: listWidget(item => <div style={{ height: ITEM_HEIGHT }}>Item {item.id.slice(4)}</div>),
        ariaLabelItem: listExpression(item => `Item ${item.id.slice(4)}`),
        ...overrides
    };
}

async function renderGallery(props: GalleryContainerProps): Promise<RenderResult> {
    const screen = await render(<Gallery {...props} />);
    await expect.element(screen.getByRole("listitem", { name: "Item 1", exact: true })).toBeVisible();
    return screen;
}

function rect(screen: RenderResult, name: string): DOMRect {
    return screen.getByRole("listitem", { name, exact: true }).element().getBoundingClientRect();
}

describe("Gallery layout", () => {
    test.each(breakpoints)("shows $columns items per row on $name", async ({ width, columns }) => {
        await page.viewport(width, 800);
        const screen = await renderGallery(galleryProps());

        const first = rect(screen, "Item 1");
        const firstRow = screen
            .getByRole("listitem")
            .elements()
            .filter(item => Math.abs(item.getBoundingClientRect().top - first.top) < 1);
        const nextRowStart = rect(screen, `Item ${columns + 1}`);

        expect(firstRow).toHaveLength(columns);
        expect(nextRowStart.left).toBeCloseTo(first.left, 0);
        expect(nextRowStart.top).toBeGreaterThanOrEqual(first.bottom);
    });
});

describe("Gallery keyboard navigation", () => {
    test.each(breakpoints)("arrow down on $name moves focus to the item below", async ({ width, columns }) => {
        await page.viewport(width, 800);
        const screen = await renderGallery(galleryProps());
        const below = screen.getByRole("listitem", { name: `Item ${columns + 2}`, exact: true });

        await screen.getByRole("listitem", { name: "Item 2", exact: true }).click();
        await userEvent.keyboard("{ArrowDown}");

        await expect.element(below).toHaveFocus();
        expect(rect(screen, `Item ${columns + 2}`).left).toBeCloseTo(rect(screen, "Item 2").left, 0);
        expect(rect(screen, `Item ${columns + 2}`).top).toBeGreaterThanOrEqual(rect(screen, "Item 2").bottom);
    });
});

describe("Gallery virtual scrolling", () => {
    // Two pages are loaded, so the data source's limit is a whole number of pages.
    const LOADED = PAGE_SIZE * 2;

    function virtualScrollingProps(datasource = items(LOADED)): GalleryContainerProps {
        return galleryProps({ pagination: "virtualScrolling", datasource });
    }

    function content(screen: RenderResult): HTMLElement {
        return screen.container.querySelector(".widget-gallery-content")!;
    }

    async function renderScrollableGallery(props: GalleryContainerProps): Promise<RenderResult> {
        await page.viewport(1280, 800);
        const screen = await renderGallery(props);
        // Until its height is locked, the gallery shows every item and doesn't scroll.
        await expect.poll(() => content(screen).scrollHeight - content(screen).clientHeight).toBeGreaterThan(0);
        return screen;
    }

    test("scrolling to the last item asks the data source for the next page", async () => {
        const props = virtualScrollingProps();
        const screen = await renderScrollableGallery(props);

        content(screen).scrollTo({ top: content(screen).scrollHeight });

        await expect.poll(() => props.datasource.setLimit).toHaveBeenCalledWith(LOADED + PAGE_SIZE);
    });

    test("keeps its height when the next page arrives, so the new items are scrolled into view", async () => {
        const screen = await renderScrollableGallery(virtualScrollingProps());
        const height = content(screen).getBoundingClientRect().height;

        await screen.rerender(<Gallery {...virtualScrollingProps(items(LOADED + PAGE_SIZE))} />);
        await expect.element(screen.getByRole("listitem", { name: `Item ${LOADED + PAGE_SIZE}` })).toBeInTheDocument();

        expect(content(screen).getBoundingClientRect().height).toBeCloseTo(height, 0);
        await expect.element(screen.getByRole("listitem", { name: `Item ${LOADED + PAGE_SIZE}` })).not.toBeInViewport();
    });

    test("scrolling part of the way through the loaded pages doesn't ask for more", async () => {
        const screen = await renderScrollableGallery(virtualScrollingProps());
        const next = virtualScrollingProps(items(LOADED + PAGE_SIZE));
        await screen.rerender(<Gallery {...next} />);
        await expect.element(screen.getByRole("listitem", { name: `Item ${LOADED + PAGE_SIZE}` })).toBeInTheDocument();

        content(screen).scrollTo({ top: ITEM_HEIGHT });
        await expect.poll(() => content(screen).scrollTop).toBe(ITEM_HEIGHT);
        // The scroll event is dispatched on the next frame.
        await new Promise(requestAnimationFrame);
        expect(next.datasource.setLimit).not.toHaveBeenCalledWith(LOADED + PAGE_SIZE * 2);

        content(screen).scrollTo({ top: content(screen).scrollHeight });
        await expect.poll(() => next.datasource.setLimit).toHaveBeenCalledWith(LOADED + PAGE_SIZE * 2);
    });
});
