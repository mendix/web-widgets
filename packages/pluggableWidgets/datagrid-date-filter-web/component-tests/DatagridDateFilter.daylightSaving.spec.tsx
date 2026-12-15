import { AttributeMetaData } from "mendix";
import { and, attribute, dayGreaterThanOrEqual, dayLessThan, equals, literal } from "mendix/filters/builders";
import { ReactElement } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { FilterAPI, getGlobalFilterContextObject } from "@mendix/widget-plugin-filtering/context";
import { value } from "@mendix/widget-plugin-filtering/result-meta";
import { DateInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/DateInputFilterStore";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { EditableValueBuilder, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import DatagridDateFilter from "../src/DatagridDateFilter";
import { dateFilterTextDefaults } from "../src/system-texts.defaults";

const HOUR = 60 * 60 * 1000;
// The browser runs in Europe/Amsterdam (`componentTests.timezoneId` in package.json), where DST ends on this day.
const DST_END = new Date(2026, 9, 25);

type Node = { op: string; args: unknown[] };

function dateStore(): DateInputFilterStore {
    const attr = new ListAttributeValueBuilder()
        .withType("DateTime")
        .withFilterable(true)
        .build() as unknown as AttributeMetaData<Date>;
    return new DateInputFilterStore([attr], null);
}

async function renderFilter(store: DateInputFilterStore): Promise<RenderResult> {
    const FilterContext = getGlobalFilterContextObject();
    const api: FilterAPI = {
        version: 3,
        parentChannelName: "datagrid1",
        provider: value({ type: "direct", store }),
        filterObserver: {} as ObservableFilterHost
    };
    const Layout = (): ReactElement => (
        <FilterContext.Provider value={api}>
            <div style={{ position: "absolute", width: 260, top: 40, left: 40 }}>
                <DatagridDateFilter
                    name="dateFilter"
                    class=""
                    tabIndex={0}
                    texts={mockTexts(dateFilterTextDefaults)}
                    attrChoice="auto"
                    attributes={[]}
                    defaultFilter="between"
                    adjustable
                    startDateAttribute={new EditableValueBuilder<Date>().build()}
                    endDateAttribute={new EditableValueBuilder<Date>().build()}
                />
            </div>
        </FilterContext.Provider>
    );
    return render(<Layout />);
}

function dayName(date: Date): string {
    const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
    const month = date.toLocaleDateString("en-US", { month: "long" });
    return `Choose ${weekday}, ${month} ${date.getDate()}th, ${date.getFullYear()}`;
}

function upperBound(condition: unknown): Date {
    const range = condition as Node;
    const lessThan = range.args.find(arg => (arg as Node).op === "dayLessThan") as Node;
    return (lessThan.args[1] as { value: Date }).value;
}

describe("Date filter Between on the day daylight saving time ends", () => {
    beforeEach(() => {
        const node =
            (op: string) =>
            (...args: unknown[]): Node => ({ op, args });
        vi.mocked(and).mockImplementation(node("and") as unknown as typeof and);
        vi.mocked(equals).mockImplementation(node("equals") as unknown as typeof equals);
        vi.mocked(dayGreaterThanOrEqual).mockImplementation(
            node("dayGreaterThanOrEqual") as unknown as typeof dayGreaterThanOrEqual
        );
        vi.mocked(dayLessThan).mockImplementation(node("dayLessThan") as unknown as typeof dayLessThan);
        vi.mocked(attribute).mockImplementation(((id: string) => ({ id })) as unknown as typeof attribute);
        vi.mocked(literal).mockImplementation(((v: unknown) => ({ value: v })) as unknown as typeof literal);
    });

    test("keeps records on the end date in the range", async () => {
        const nextDay = new Date(DST_END.getFullYear(), DST_END.getMonth(), DST_END.getDate() + 1);
        expect(nextDay.getTime() - DST_END.getTime(), "the browser runs in a time zone where DST ends").toBe(25 * HOUR);
        const store = dateStore();
        const screen = await renderFilter(store);

        await screen.getByRole("button", { name: "Show calendar" }).click();
        await expect.element(screen.getByRole("dialog", { name: "Choose Date" })).toBeVisible();
        const select = (name: string): HTMLSelectElement =>
            screen.container.querySelector<HTMLSelectElement>(`.react-datepicker select.react-datepicker__${name}`)!;
        await userEvent.selectOptions(select("year-select"), "2026");
        await userEvent.selectOptions(select("month-select"), "9");
        await screen.getByRole("gridcell", { name: dayName(new Date(2026, 9, 19)) }).click();
        await screen.getByRole("gridcell", { name: dayName(DST_END) }).click();

        await expect.poll(() => store.arg2.value).toEqual(DST_END);
        expect(upperBound(store.condition)).toEqual(nextDay);
    });
});
