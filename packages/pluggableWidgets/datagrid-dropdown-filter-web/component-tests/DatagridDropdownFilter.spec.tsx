import { AssociationMetaData, AttributeMetaData } from "mendix";
import { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { EnumFilterStore } from "@mendix/widget-plugin-dropdown-filter/stores/EnumFilterStore";
import { FilterAPI, getGlobalFilterContextObject } from "@mendix/widget-plugin-filtering/context";
import { value } from "@mendix/widget-plugin-filtering/result-meta";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { dynamic, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import DatagridDropdownFilter from "../src/DatagridDropdownFilter";
import type { DatagridDropdownFilterContainerProps } from "../typings/DatagridDropdownFilterProps";

const VIEWPORT = { width: 1280, height: 800 };
const FILTER_WIDTH = 240;
// Mirrors --wdf-menu-max-height in the data-widgets module's _datagrid-dropdown-filter.scss.
const MENU_MAX_HEIGHT = 320;

// An enumeration with values "c1".."cN", shown as "Country 1".."Country N".
function enumStore(optionCount: number): EnumFilterStore {
    const universe = Array.from({ length: optionCount }, (_, i) => `c${i + 1}`);
    const attr = new ListAttributeValueBuilder<string>()
        .withType("Enum")
        .withUniverse(universe)
        .withFormatter(
            (v: string) => `Country ${v.slice(1)}`,
            () => undefined
        )
        .withFilterable(true)
        .build() as unknown as AttributeMetaData<string>;
    return new EnumFilterStore([attr], null);
}

function filterProps(
    overrides: Partial<DatagridDropdownFilterContainerProps> = {}
): DatagridDropdownFilterContainerProps {
    return {
        name: "dropdownFilter",
        class: "",
        tabIndex: 0,
        baseType: "attr",
        attrChoice: "auto",
        attr: undefined as unknown as AttributeMetaData<string>,
        auto: true,
        filterOptions: [],
        refEntity: undefined as unknown as AssociationMetaData,
        refCaptionSource: "attr",
        fetchOptionsLazy: false,
        filterable: false,
        multiSelect: false,
        clearable: true,
        selectedItemsStyle: "text",
        selectionMethod: "checkbox",
        ariaLabel: dynamic.available("Country filter"),
        emptyOptionCaption: dynamic.available("None"),
        emptySelectionCaption: dynamic.available("Select"),
        filterInputPlaceholderCaption: dynamic.available("Search"),
        ...overrides
    };
}

// A datagrid provides the filter store through the global filter context; this places the filter in a header cell.
async function renderFilter(
    store: EnumFilterStore,
    props: DatagridDropdownFilterContainerProps,
    position: { top: number; left: number; width?: number } = { top: 40, left: 40 }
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
                <DatagridDropdownFilter {...props} />
            </div>
        </FilterContext.Provider>
    );
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    return render(<Layout />);
}

function trigger(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".widget-dropdown-filter")!;
}

function popoverRect(screen: RenderResult): DOMRect {
    return screen.container.querySelector(".widget-dropdown-filter-popover")!.getBoundingClientRect();
}

// The focused combobox points at the highlighted option with aria-activedescendant.
function highlightedOption(combobox: Element): string | undefined {
    const id = combobox.getAttribute("aria-activedescendant");
    return id ? (document.getElementById(id)?.textContent ?? undefined) : undefined;
}

async function openMenu(screen: RenderResult): Promise<void> {
    await page.elementLocator(trigger(screen)).click();
    await expect.element(screen.getByRole("option").first()).toBeVisible();
}

describe.each([
    { mode: "select", filterable: false, multiSelect: false },
    { mode: "combobox", filterable: true, multiSelect: false },
    { mode: "tag picker", filterable: true, multiSelect: true }
])("$mode menu accessibility", ({ filterable, multiSelect }) => {
    test.each([
        { caption: "Filtrar país", name: "Filtrar país" },
        { caption: "", name: "filter" },
        { caption: "  ", name: "filter" }
    ])("gives the listbox the name '$name' for caption '$caption'", async ({ caption, name }) => {
        const screen = await renderFilter(
            enumStore(5),
            filterProps({ filterable, multiSelect, ariaLabel: dynamic.available(caption) })
        );
        const control = screen.getByRole("combobox", { name });

        await control.click();
        await userEvent.keyboard("{ArrowDown}");

        await expect.element(screen.getByRole("listbox", { name })).toBeVisible();
    });
});

describe("Dropdown filter menu", () => {
    test("opens under the trigger with the trigger's width", async () => {
        const screen = await renderFilter(enumStore(5), filterProps());

        await openMenu(screen);

        const [box, menu] = [trigger(screen).getBoundingClientRect(), popoverRect(screen)];
        expect(menu.top).toBeGreaterThanOrEqual(box.bottom);
        expect(menu.top).toBeLessThanOrEqual(box.bottom + 8);
        expect(menu.left).toBeCloseTo(box.left, 0);
        expect(menu.width).toBeCloseTo(box.width, 0);
    });

    test("caps a long list at the maximum height and scrolls the highlighted option into view", async () => {
        const screen = await renderFilter(enumStore(40), filterProps());
        await openMenu(screen);
        const country30 = screen.getByRole("option", { name: "Country 30" });

        expect(screen.getByRole("listbox").element().getBoundingClientRect().height).toBeLessThanOrEqual(
            MENU_MAX_HEIGHT
        );
        await expect.element(country30).not.toBeInViewport();

        // The list starts with the "None" option.
        for (let i = 0; i < 31; i++) {
            await userEvent.keyboard("{ArrowDown}");
        }

        await expect.poll(() => highlightedOption(trigger(screen))).toBe("Country 30");
        await expect.element(country30).toBeInViewport({ ratio: 1 });
    });
});

describe("Dropdown filter multi-select", () => {
    test("toggles options with the keyboard, keeps the menu open and lists the selection", async () => {
        const store = enumStore(5);
        const screen = await renderFilter(store, filterProps({ multiSelect: true }));
        const value = screen.container.querySelector(".widget-dropdown-filter-toggle")!;

        trigger(screen).focus();
        await userEvent.keyboard("{Enter}{ArrowDown}");
        await expect.poll(() => highlightedOption(trigger(screen))).toBe("Country 1");
        await userEvent.keyboard("{Enter}{ArrowDown}");
        await expect.poll(() => highlightedOption(trigger(screen))).toBe("Country 2");
        await userEvent.keyboard("{Enter}");

        await expect
            .element(screen.getByRole("option", { name: "Country 2" }))
            .toHaveAttribute("aria-selected", "true");
        expect([...store.selected]).toEqual(["c1", "c2"]);
        expect(value.textContent).toBe("Country 1, Country 2");

        await userEvent.keyboard("{Enter}");

        await expect
            .element(screen.getByRole("option", { name: "Country 2" }))
            .toHaveAttribute("aria-selected", "false");
        expect([...store.selected]).toEqual(["c1"]);
        expect(value.textContent).toBe("Country 1");
    });

    test("wraps selected tags inside the filter and keeps the menu under the growing field", async () => {
        const store = enumStore(6);
        const screen = await renderFilter(
            store,
            filterProps({ filterable: true, multiSelect: true, selectedItemsStyle: "boxes" })
        );
        const input = screen.getByRole("combobox", { name: "Country filter" });
        const tags = (): DOMRect[] =>
            Array.from(screen.container.querySelectorAll(".widget-dropdown-filter-selected-item"), tag =>
                tag.getBoundingClientRect()
            );

        // Opening the menu highlights the first option.
        await input.click();
        for (const caption of ["Country 1", "Country 2", "Country 3"]) {
            await expect.poll(() => highlightedOption(input.element())).toBe(caption);
            await userEvent.keyboard("{Enter}{ArrowDown}");
        }

        await expect.poll(() => tags().length).toBe(3);
        expect([...store.selected]).toEqual(["c1", "c2", "c3"]);
        const field = trigger(screen).getBoundingClientRect();
        for (const tag of tags()) {
            expect(tag.left).toBeGreaterThanOrEqual(field.left);
            expect(tag.right).toBeLessThanOrEqual(field.right);
            expect(tag.bottom).toBeLessThanOrEqual(field.bottom);
        }
        expect(tags()[2].top).toBeGreaterThanOrEqual(tags()[0].bottom);
        await expect.poll(() => popoverRect(screen).top).toBeGreaterThanOrEqual(field.bottom);
        expect(popoverRect(screen).top).toBeLessThanOrEqual(field.bottom + 8);
    });
});
