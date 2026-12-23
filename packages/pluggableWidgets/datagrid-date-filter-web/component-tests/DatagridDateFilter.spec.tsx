import { AttributeMetaData } from "mendix";
import { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { FilterAPI, getGlobalFilterContextObject } from "@mendix/widget-plugin-filtering/context";
import { value } from "@mendix/widget-plugin-filtering/result-meta";
import { DateInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/DateInputFilterStore";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { EditableValueBuilder, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import DatagridDateFilter from "../src/DatagridDateFilter";
import { dateFilterTextDefaults } from "../src/system-texts.defaults";
import type { DatagridDateFilterContainerProps } from "../typings/DatagridDateFilterProps";

const VIEWPORT = { width: 1280, height: 800 };
// Room for the calendar both above and below the filter, so it is placed where the widget prefers, not where it fits.
const MID_VIEWPORT = { top: 380, left: 40 };
const FILTER_WIDTH = 260;
// Narrower than the calendar, so a calendar aligned to the input's left would overflow the viewport's right edge.
const NARROW_FILTER_WIDTH = 150;

function dateStore(): DateInputFilterStore {
    const attr = new ListAttributeValueBuilder()
        .withType("DateTime")
        .withFilterable(true)
        .build() as unknown as AttributeMetaData<Date>;
    return new DateInputFilterStore([attr], null);
}

function filterProps(overrides: Partial<DatagridDateFilterContainerProps> = {}): DatagridDateFilterContainerProps {
    return {
        name: "dateFilter",
        class: "",
        tabIndex: 0,
        texts: mockTexts(dateFilterTextDefaults),
        attrChoice: "auto",
        attributes: [],
        defaultFilter: "equal",
        adjustable: true,
        ...overrides
    };
}

// A datagrid provides the filter store through the global filter context; this places the filter in a header cell.
// Without `window.mx` the filter uses the en-US locale and its M/d/yyyy date pattern.
async function renderFilter(
    store: DateInputFilterStore,
    props: DatagridDateFilterContainerProps,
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
                <DatagridDateFilter {...props} />
            </div>
        </FilterContext.Provider>
    );
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    return render(<Layout />);
}

function calendar(screen: RenderResult): HTMLElement | null {
    return screen.container.querySelector<HTMLElement>(".react-datepicker");
}

async function openCalendar(screen: RenderResult): Promise<{ input: DOMRect; calendar: DOMRect }> {
    await screen.getByRole("button", { name: "Show calendar" }).click();
    await expect.element(screen.getByRole("dialog", { name: "Choose Date" })).toBeVisible();
    return {
        input: screen.getByRole("textbox").element().getBoundingClientRect(),
        calendar: calendar(screen)!.getBoundingClientRect()
    };
}

// A day of the month the calendar opens on (the current month), named the way the calendar announces it.
function dayOfThisMonth(day: 10 | 15 | 20): { date: Date; name: string } {
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth(), day);
    const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
    const month = date.toLocaleDateString("en-US", { month: "long" });
    return { date, name: `Choose ${weekday}, ${month} ${day}th, ${date.getFullYear()}` };
}

function expectInsideViewport(rect: DOMRect): void {
    expect(rect.top).toBeGreaterThanOrEqual(0);
    expect(rect.left).toBeGreaterThanOrEqual(0);
    expect(rect.bottom).toBeLessThanOrEqual(VIEWPORT.height);
    expect(rect.right).toBeLessThanOrEqual(VIEWPORT.width);
}

describe("Date filter calendar", () => {
    test("opens under the input, aligned to the input's left edge", async () => {
        const screen = await renderFilter(dateStore(), filterProps(), MID_VIEWPORT);

        const { input, calendar } = await openCalendar(screen);

        expect(calendar.top).toBeGreaterThanOrEqual(input.bottom);
        expect(calendar.top).toBeLessThanOrEqual(input.bottom + 16);
        // The input sits at a fractional x, the calendar is placed at whole pixels.
        expect(Math.abs(calendar.left - input.left)).toBeLessThanOrEqual(1);
        expectInsideViewport(calendar);
    });

    test("stays inside the viewport for a filter in the bottom-right corner", async () => {
        const screen = await renderFilter(dateStore(), filterProps(), {
            top: VIEWPORT.height - 60,
            left: VIEWPORT.width - NARROW_FILTER_WIDTH,
            width: NARROW_FILTER_WIDTH
        });

        const { input } = await openCalendar(screen);
        expect(calendar(screen)!.getBoundingClientRect().width).toBeGreaterThan(NARROW_FILTER_WIDTH);

        await expect.poll(() => calendar(screen)!.getBoundingClientRect().bottom).toBeLessThanOrEqual(input.top);
        expectInsideViewport(calendar(screen)!.getBoundingClientRect());
    });

    test("picking a day applies that day", async () => {
        const store = dateStore();
        const valueAttribute = new EditableValueBuilder<Date>().build();
        const screen = await renderFilter(store, filterProps({ valueAttribute }));
        const day = dayOfThisMonth(15);

        await openCalendar(screen);
        await screen.getByRole("gridcell", { name: day.name }).click();

        await expect.poll(() => valueAttribute.setValue).toHaveBeenLastCalledWith(day.date);
        expect(store.arg1.value).toEqual(day.date);
        await expect
            .element(screen.getByRole("textbox"))
            .toHaveValue(`${day.date.getMonth() + 1}/15/${day.date.getFullYear()}`);
    });

    test("picking two days with Between applies them as the range", async () => {
        const store = dateStore();
        const startDateAttribute = new EditableValueBuilder<Date>().build();
        const endDateAttribute = new EditableValueBuilder<Date>().build();
        const screen = await renderFilter(store, filterProps({ startDateAttribute, endDateAttribute }));
        const [start, end] = [dayOfThisMonth(10), dayOfThisMonth(20)];

        await screen.getByRole("combobox", { name: "Equal" }).click();
        // Hover first, as a user's pointer does: an instant move-and-click on an option sends the filter type
        // selector (packages/shared) into a render loop, a timing issue reported separately.
        await screen.getByRole("option", { name: "Between" }).hover();
        await screen.getByRole("option", { name: "Between" }).click();
        // Choosing a type moves focus to the input, which opens the calendar.
        await expect.element(screen.getByRole("dialog", { name: "Choose Date" })).toBeVisible();
        await screen.getByRole("gridcell", { name: start.name }).click();
        await screen.getByRole("gridcell", { name: end.name }).click();

        await expect.poll(() => endDateAttribute.setValue).toHaveBeenLastCalledWith(end.date);
        expect(startDateAttribute.setValue).toHaveBeenLastCalledWith(start.date);
        expect(store.filterFunction).toBe("between");
    });
});

describe("Date filter input", () => {
    test("typing a date in the app's date pattern applies that day", async () => {
        const store = dateStore();
        const valueAttribute = new EditableValueBuilder<Date>().build();
        const screen = await renderFilter(store, filterProps({ valueAttribute }));

        await userEvent.type(screen.getByRole("textbox"), "3/7/2024");

        // Local midnight: the filter compares whole days in the user's time zone.
        await expect.poll(() => valueAttribute.setValue).toHaveBeenLastCalledWith(new Date(2024, 2, 7));
        expect(store.arg1.value).toEqual(new Date(2024, 2, 7));
    });
});
