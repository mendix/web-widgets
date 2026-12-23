import type { ObjectItem } from "mendix";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { dragBy } from "@mendix/component-tests/pointer";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    actionValue,
    dynamic,
    EditableValueBuilder,
    listAction,
    listAttribute,
    ListValueBuilder,
    obj
} from "@mendix/widget-plugin-test-utils";
import MxCalendar from "../src/Calendar";
import { calendarTextDefaults } from "../src/texts/system-texts.defaults";
import type { CalendarContainerProps } from "../typings/CalendarProps";

// The calendar works in the browser's time zone, so every date here is built with the local
// `Date` constructor. Mid-January keeps the week clear of daylight saving changes in any zone.
const JAN = 0;
const MIN_HOUR = 8;
const MAX_HOUR = 18;
const STEP_MINUTES = 30;

interface EventSpec {
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
}

interface Actions {
    onCreateEvent: ReturnType<typeof actionValue>;
    onDragDropResize: ReturnType<typeof actionValue>;
}

function calendarProps(events: EventSpec[], view: "week" | "month"): [CalendarContainerProps, Actions] {
    const items = events.map(() => obj());
    const eventOf = (item: ObjectItem): EventSpec => events[items.indexOf(item)];
    const actions: Actions = { onCreateEvent: actionValue(), onDragDropResize: actionValue() };
    const props: CalendarContainerProps = {
        name: "calendar",
        class: "",
        texts: mockTexts(calendarTextDefaults),
        databaseDataSource: new ListValueBuilder().withItems(items).build(),
        titleType: "attribute",
        titleAttribute: listAttribute(item => eventOf(item).title),
        startAttribute: listAttribute(item => eventOf(item).start),
        endAttribute: listAttribute(item => eventOf(item).end),
        allDayAttribute: listAttribute(item => eventOf(item).allDay ?? false),
        editable: dynamic.available(true),
        view: "standard",
        defaultViewStandard: view,
        defaultViewCustom: "work_week",
        yearDayClickViewStandard: "day",
        yearDayClickViewCustom: "day",
        showEventDate: dynamic.available(true),
        minHour: MIN_HOUR,
        maxHour: MAX_HOUR,
        showAllEvents: true,
        showMultiDayTimes: true,
        step: STEP_MINUTES,
        timeslots: 2,
        startDateAttribute: new EditableValueBuilder<Date>().withValue(new Date(2025, JAN, 15)).build(),
        toolbarItems: [],
        customViewShowMonday: true,
        customViewShowTuesday: true,
        customViewShowWednesday: true,
        customViewShowThursday: true,
        customViewShowFriday: true,
        customViewShowSaturday: true,
        customViewShowSunday: true,
        onCreateEvent: actions.onCreateEvent as CalendarContainerProps["onCreateEvent"],
        onDragDropResize: listAction(
            () => actions.onDragDropResize
        ) as unknown as CalendarContainerProps["onDragDropResize"],
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 700,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 0,
        overflowY: "auto"
    };
    return [props, actions];
}

async function renderCalendar(props: CalendarContainerProps): Promise<RenderResult> {
    await page.viewport(1280, 800);
    const screen = await render(
        <div style={{ width: 900, padding: 20 }}>
            <MxCalendar {...props} />
        </div>
    );
    await expect.element(page.getByRole("columnheader").first()).toBeVisible();
    return screen;
}

function rect(element: Element): DOMRect {
    return element.getBoundingClientRect();
}

function eventBox(screen: RenderResult, title: string): Element {
    return screen.getByText(title).element().closest(".rbc-event")!;
}

// The day column of the week view under the column header, e.g. "16 Thu".
function dayColumn(screen: RenderResult, header: string): Element {
    const headerBox = rect(screen.getByRole("columnheader", { name: header }).element().closest(".rbc-header")!);
    const columns = Array.from(screen.container.querySelectorAll(".rbc-time-content .rbc-day-slot"));
    const column = columns.find(c => {
        const center = (rect(c).left + rect(c).right) / 2;
        return center > headerBox.left && center < headerBox.right;
    });
    expect(column, `day column under ${header}`).toBeDefined();
    return column!;
}

// Where `hour` lies in a day column that runs from MIN_HOUR to MAX_HOUR.
function yOfHour(column: Element, hour: number): number {
    const box = rect(column);
    return box.top + ((hour - MIN_HOUR) / (MAX_HOUR - MIN_HOUR)) * box.height;
}

function hourHeight(column: Element): number {
    return rect(column).height / (MAX_HOUR - MIN_HOUR);
}

function slotHeight(column: Element): number {
    return hourHeight(column) * (STEP_MINUTES / 60);
}

// The calendar snaps a dragged edge to the start of the slot it is in, so a drag of exactly an hour
// can end a hair short of the line. Users drag past it; half a slot past is still that hour.
function oneHourDown(column: Element): number {
    return hourHeight(column) + slotHeight(column) / 2;
}

const planning = (): EventSpec => ({
    title: "Planning",
    start: new Date(2025, JAN, 16, 10),
    end: new Date(2025, JAN, 16, 12)
});

describe("Calendar", () => {
    test("week view: places an event in its day's column, from its start to its end hour", async () => {
        const [props] = calendarProps([planning()], "week");
        const screen = await renderCalendar(props);

        const thursday = dayColumn(screen, "16 Thu");
        const box = rect(eventBox(screen, "Planning"));
        expect(box.left).toBeGreaterThanOrEqual(rect(thursday).left);
        expect(box.right).toBeLessThanOrEqual(rect(thursday).right);
        expect(box.width).toBeGreaterThan(rect(thursday).width / 2);
        expect(box.top).toBeCloseTo(yOfHour(thursday, 10), 0);
        expect(box.bottom).toBeCloseTo(yOfHour(thursday, 12), 0);
    });

    test("month view: spans an event over the cells of the days it covers", async () => {
        const [props] = calendarProps(
            [{ title: "Offsite", start: new Date(2025, JAN, 13, 9), end: new Date(2025, JAN, 14, 17) }],
            "month"
        );
        const screen = await renderCalendar(props);

        const box = rect(eventBox(screen, "Offsite"));
        const monday = rect(screen.getByRole("cell", { name: "13", exact: true }).element().closest(".rbc-date-cell")!);
        const tuesday = rect(
            screen.getByRole("cell", { name: "14", exact: true }).element().closest(".rbc-date-cell")!
        );
        // Event segments are inset by a 1 px padding from the cell edges.
        expect(Math.abs(box.left - monday.left)).toBeLessThanOrEqual(2);
        expect(Math.abs(box.right - tuesday.right)).toBeLessThanOrEqual(2);
        expect(box.top).toBeGreaterThan(monday.bottom - 1);
    });

    test("dragging an event one column right and one hour down moves it to the next day, an hour later", async () => {
        const [props, actions] = calendarProps([planning()], "week");
        const screen = await renderCalendar(props);
        const thursday = dayColumn(screen, "16 Thu");
        const friday = dayColumn(screen, "17 Fri");

        await dragBy(
            page.elementLocator(eventBox(screen, "Planning")),
            rect(friday).left - rect(thursday).left,
            oneHourDown(thursday)
        );

        await expect.poll(() => actions.onDragDropResize.execute).toHaveBeenCalledTimes(1);
        expect(actions.onDragDropResize.execute).toHaveBeenCalledWith({
            oldStart: new Date(2025, JAN, 16, 10),
            oldEnd: new Date(2025, JAN, 16, 12),
            newStart: new Date(2025, JAN, 17, 11),
            newEnd: new Date(2025, JAN, 17, 13)
        });
    });

    test("dragging the bottom edge of an event down by an hour ends it an hour later", async () => {
        const [props, actions] = calendarProps([planning()], "week");
        const screen = await renderCalendar(props);
        const thursday = dayColumn(screen, "16 Thu");
        const event = page.elementLocator(eventBox(screen, "Planning"));

        // The resize handle only shows while the pointer is over the event.
        await event.hover();
        await dragBy(
            page.elementLocator(
                eventBox(screen, "Planning").querySelector(
                    ".rbc-addons-dnd-resize-ns-anchor:last-child .rbc-addons-dnd-resize-ns-icon"
                )!
            ),
            0,
            oneHourDown(thursday)
        );

        await expect.poll(() => actions.onDragDropResize.execute).toHaveBeenCalledTimes(1);
        expect(actions.onDragDropResize.execute).toHaveBeenCalledWith({
            oldStart: new Date(2025, JAN, 16, 10),
            oldEnd: new Date(2025, JAN, 16, 12),
            newStart: new Date(2025, JAN, 16, 10),
            newEnd: new Date(2025, JAN, 16, 13)
        });
    });

    test("clicking an empty slot creates an event for that slot", async () => {
        const [props, actions] = calendarProps([planning()], "week");
        const screen = await renderCalendar(props);
        const friday = dayColumn(screen, "17 Fri");

        await page.elementLocator(friday).click({
            position: { x: rect(friday).width / 2, y: yOfHour(friday, 14) - rect(friday).top + slotHeight(friday) / 2 }
        });

        await expect.poll(() => actions.onCreateEvent.execute).toHaveBeenCalledTimes(1);
        expect(actions.onCreateEvent.execute).toHaveBeenCalledWith({
            startDate: new Date(2025, JAN, 17, 14),
            endDate: new Date(2025, JAN, 17, 14, STEP_MINUTES),
            allDay: false
        });
    });
});
