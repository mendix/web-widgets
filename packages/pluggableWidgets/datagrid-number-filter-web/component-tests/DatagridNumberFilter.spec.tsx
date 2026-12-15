import { Big } from "big.js";
import { AttributeMetaData } from "mendix";
import { ReactElement } from "react";
import { describe, expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { FilterAPI, getGlobalFilterContextObject } from "@mendix/widget-plugin-filtering/context";
import { value } from "@mendix/widget-plugin-filtering/result-meta";
import { NumberInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/NumberInputFilterStore";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { EditableValueBuilder, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import DatagridNumberFilter from "../src/DatagridNumberFilter";
import { numberFilterTextDefaults } from "../src/system-texts.defaults";
import type { DatagridNumberFilterContainerProps } from "../typings/DatagridNumberFilterProps";

const VIEWPORT = { width: 1280, height: 800 };
// Room for the menu both above and below the filter, so it is placed where the widget prefers, not where it fits.
const MID_VIEWPORT = { top: 380, left: 40 };
const FILTER_WIDTH = 220;
// Narrower than the type menu, so a menu aligned to the button's left would overflow the viewport's right edge.
const NARROW_FILTER_WIDTH = 120;

function numberStore(): NumberInputFilterStore {
    const attr = new ListAttributeValueBuilder<Big>()
        .withType("Decimal")
        .withFormatter(
            v => (v ? v.toString() : ""),
            text => {
                if (text === "") {
                    return { valid: true, value: undefined };
                }
                return Number.isNaN(Number(text)) ? { valid: false } : { valid: true, value: new Big(text) };
            }
        )
        .withFilterable(true)
        .build() as unknown as AttributeMetaData<Big>;
    return new NumberInputFilterStore([attr], null);
}

function filterProps(overrides: Partial<DatagridNumberFilterContainerProps> = {}): DatagridNumberFilterContainerProps {
    return {
        name: "numberFilter",
        class: "",
        tabIndex: 0,
        texts: mockTexts(numberFilterTextDefaults),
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
    store: NumberInputFilterStore,
    props: DatagridNumberFilterContainerProps,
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
                <DatagridNumberFilter {...props} />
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

describe("Number filter type menu", () => {
    test("opens under its button, aligned to the button's left edge", async () => {
        const screen = await renderFilter(numberStore(), filterProps(), MID_VIEWPORT);

        const { button, menu } = await openTypeMenu(screen);

        expect(menu.top).toBeGreaterThanOrEqual(button.bottom - 1);
        expect(menu.top).toBeLessThanOrEqual(button.bottom + 8);
        expect(menu.left).toBeCloseTo(button.left, 0);
        expectInsideViewport(menu);
    });

    test("stays inside the viewport for a filter in the bottom-right corner", async () => {
        const screen = await renderFilter(numberStore(), filterProps(), {
            top: VIEWPORT.height - 60,
            left: VIEWPORT.width - NARROW_FILTER_WIDTH,
            width: NARROW_FILTER_WIDTH
        });

        const { button } = await openTypeMenu(screen);
        expect(typeMenu(screen).getBoundingClientRect().width).toBeGreaterThan(NARROW_FILTER_WIDTH);

        await expect.poll(() => typeMenu(screen).getBoundingClientRect().bottom).toBeLessThanOrEqual(button.top);
        expectInsideViewport(typeMenu(screen).getBoundingClientRect());
    });

    test("picks a type with the keyboard and moves focus to the number input", async () => {
        const store = numberStore();
        const screen = await renderFilter(store, filterProps(), { top: 40, left: 40 });

        typeButton(screen).focus();
        await userEvent.keyboard("{Enter}");
        await expect.poll(() => highlightedType(screen)).toBe("Equal");

        await userEvent.keyboard("{ArrowDown}{ArrowDown}");
        await expect.poll(() => highlightedType(screen)).toBe("Smaller than");
        await userEvent.keyboard("{Enter}");

        await expect.element(screen.getByRole("option").first()).not.toBeInTheDocument();
        await expect
            .element(screen.getByRole("combobox", { name: "Smaller than" }))
            .toHaveAttribute("aria-expanded", "false");
        await expect.element(screen.getByRole("textbox")).toHaveFocus();
        expect(store.filterFunction).toBe("smaller");
    });
});

describe("Number filter input", () => {
    test("applies the typed number once, after the configured delay", async () => {
        const DELAY = 800;
        const valueAttribute = new EditableValueBuilder<Big>().build();
        const applied: Array<{ value: string; at: number }> = [];
        vi.mocked(valueAttribute.setValue).mockImplementation(v => {
            applied.push({ value: String(v), at: performance.now() });
        });
        const store = numberStore();
        const screen = await renderFilter(store, filterProps({ delay: DELAY, valueAttribute }), { top: 40, left: 40 });
        const input = screen.getByRole("textbox");

        let lastKeystrokeAt = 0;
        input.element().addEventListener("input", () => (lastKeystrokeAt = performance.now()));

        await userEvent.type(input, "42.5");

        await expect.poll(() => store.arg1.value?.toString(), { timeout: DELAY + 2000 }).toBe("42.5");
        await expect.poll(() => applied.map(a => a.value)).toEqual(["42.5"]);
        expect(applied[0].at - lastKeystrokeAt).toBeGreaterThanOrEqual(DELAY);
    });
});
