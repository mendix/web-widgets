import { AttributeMetaData } from "mendix";
import { reaction } from "mobx";
import { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { FilterAPI, getGlobalFilterContextObject } from "@mendix/widget-plugin-filtering/context";
import { value } from "@mendix/widget-plugin-filtering/result-meta";
import { StringInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/StringInputFilterStore";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import DatagridTextFilter from "../src/DatagridTextFilter";
import { textFilterTextDefaults } from "../src/system-texts.defaults";
import type { DatagridTextFilterContainerProps } from "../typings/DatagridTextFilterProps";

const VIEWPORT = { width: 1280, height: 800 };
// Room for the menu both above and below the filter, so it is placed where the widget prefers, not where it fits.
const MID_VIEWPORT = { top: 380, left: 40 };
const FILTER_WIDTH = 220;
// Narrower than the type menu, so a menu aligned to the button's left would overflow the viewport's right edge.
const NARROW_FILTER_WIDTH = 120;

function textStore(): StringInputFilterStore {
    const attr = new ListAttributeValueBuilder<string>()
        .withType("String")
        .withFormatter(
            v => v,
            v => ({ valid: true, value: v })
        )
        .withFilterable(true)
        .build() as AttributeMetaData<string>;
    return new StringInputFilterStore([attr], null);
}

function filterProps(overrides: Partial<DatagridTextFilterContainerProps> = {}): DatagridTextFilterContainerProps {
    return {
        name: "textFilter",
        class: "",
        tabIndex: 0,
        texts: mockTexts(textFilterTextDefaults),
        attrChoice: "auto",
        attributes: [],
        defaultFilter: "equal",
        adjustable: true,
        delay: 0,
        ...overrides
    };
}

// A datagrid provides the filter store through the global filter context; this places the filter in a header cell.
async function renderFilter(
    store: StringInputFilterStore,
    props: DatagridTextFilterContainerProps,
    position: { top: number; left: number; width?: number }
): Promise<RenderResult> {
    const FilterContext = getGlobalFilterContextObject();
    const api: FilterAPI = {
        version: 3,
        parentChannelName: "datagrid1",
        provider: value({ type: "direct", store }),
        filterObserver: {} as ObservableFilterHost
    };
    const Layout = (): ReactElement => (
        <FilterContext.Provider value={api}>
            <div style={{ position: "absolute", width: FILTER_WIDTH, ...position }}>
                <DatagridTextFilter {...props} />
            </div>
        </FilterContext.Provider>
    );
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    return render(<Layout />);
}

function typeButton(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".filter-selector-button")!;
}

function typeMenu(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".filter-selectors")!;
}

async function openTypeMenu(screen: RenderResult): Promise<{ button: DOMRect; menu: DOMRect }> {
    await page.elementLocator(typeButton(screen)).click();
    await expect.element(screen.getByRole("option", { name: "Not empty" })).toBeVisible();
    return { button: typeButton(screen).getBoundingClientRect(), menu: typeMenu(screen).getBoundingClientRect() };
}

function highlightedType(screen: RenderResult): string | undefined {
    const id = typeButton(screen).getAttribute("aria-activedescendant");
    return id ? (document.getElementById(id)?.textContent ?? undefined) : undefined;
}

function expectInsideViewport(rect: DOMRect): void {
    expect(rect.top).toBeGreaterThanOrEqual(0);
    expect(rect.left).toBeGreaterThanOrEqual(0);
    expect(rect.bottom).toBeLessThanOrEqual(VIEWPORT.height);
    expect(rect.right).toBeLessThanOrEqual(VIEWPORT.width);
}

describe("Text filter type menu", () => {
    test("opens under its button, aligned to the button's left edge", async () => {
        const screen = await renderFilter(textStore(), filterProps(), MID_VIEWPORT);

        const { button, menu } = await openTypeMenu(screen);

        expect(menu.top).toBeGreaterThanOrEqual(button.bottom - 1);
        expect(menu.top).toBeLessThanOrEqual(button.bottom + 8);
        expect(menu.left).toBeCloseTo(button.left, 0);
        expectInsideViewport(menu);
    });

    test("stays inside the viewport for a filter in the bottom-right corner", async () => {
        const screen = await renderFilter(textStore(), filterProps(), {
            top: VIEWPORT.height - 60,
            left: VIEWPORT.width - NARROW_FILTER_WIDTH,
            width: NARROW_FILTER_WIDTH
        });

        const { button } = await openTypeMenu(screen);
        expect(typeMenu(screen).getBoundingClientRect().width).toBeGreaterThan(NARROW_FILTER_WIDTH);

        await expect.poll(() => typeMenu(screen).getBoundingClientRect().bottom).toBeLessThanOrEqual(button.top);
        expectInsideViewport(typeMenu(screen).getBoundingClientRect());
    });

    test("picks a type with the keyboard and moves focus to the text input", async () => {
        const store = textStore();
        const screen = await renderFilter(store, filterProps(), { top: 40, left: 40 });

        typeButton(screen).focus();
        await userEvent.keyboard("{Enter}");
        await expect.poll(() => highlightedType(screen)).toBe("Equal");

        await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}");
        await expect.poll(() => highlightedType(screen)).toBe("Starts with");
        await userEvent.keyboard("{Enter}");

        await expect.element(screen.getByRole("option").first()).not.toBeInTheDocument();
        await expect
            .element(screen.getByRole("combobox", { name: "Starts with" }))
            .toHaveAttribute("aria-expanded", "false");
        await expect.element(screen.getByRole("textbox")).toHaveFocus();
        expect(store.filterFunction).toBe("startsWith");
    });
});

describe("Text filter input", () => {
    test("applies the typed text once, after the configured delay", async () => {
        const DELAY = 800;
        const store = textStore();
        const screen = await renderFilter(store, filterProps({ delay: DELAY }), { top: 40, left: 40 });
        const input = screen.getByRole("textbox");

        let lastKeystrokeAt = 0;
        input.element().addEventListener("input", () => (lastKeystrokeAt = performance.now()));
        const applied: Array<{ value: string | undefined; at: number }> = [];
        const stop = reaction(
            () => store.arg1.value,
            v => applied.push({ value: v, at: performance.now() })
        );

        await userEvent.type(input, "Ada");

        await expect.poll(() => store.arg1.value, { timeout: DELAY + 2000 }).toBe("Ada");
        stop();
        expect(applied.map(a => a.value)).toEqual(["Ada"]);
        expect(applied[0].at - lastKeystrokeAt).toBeGreaterThanOrEqual(DELAY);
    });
});
