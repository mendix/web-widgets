import { CSSProperties, ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { actionValue, dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { DateTimePicker } from "../src/DateTimePicker";
import type { DateTimePickerContainerProps } from "../typings/DateTimePickerProps";

const VIEWPORT = { width: 1280, height: 800 };

function pickerProps(
    value?: Date,
    overrides: Partial<DateTimePickerContainerProps> = {}
): DateTimePickerContainerProps {
    return {
        name: "datePicker1",
        id: "datePicker1",
        type: "date",
        dateFormat: "MM/dd/yyyy",
        timeFormat: "hh:mm a",
        dateTimeFormat: "MM/dd/yyyy hh:mm a",
        placeholder: dynamic.available("Pick a date"),
        dateAttribute: new EditableValueBuilder<Date>().withValue(value).build(),
        validationType: "none",
        ariaRequired: false,
        onChange: actionValue(),
        ...overrides
    };
}

async function renderPicker(props: DateTimePickerContainerProps, position: CSSProperties): Promise<RenderResult> {
    const Layout = (): ReactElement => (
        <div style={{ position: "absolute", width: 300, ...position }}>
            <DateTimePicker {...props} />
        </div>
    );
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    return render(<Layout />);
}

const rect = (element: Element): DOMRect => element.getBoundingClientRect();

// Mirrors react-datepicker's default offset: the gap between the input and the calendar.
const GAP = 10;

function input(screen: RenderResult): HTMLInputElement {
    return screen.getByRole("textbox").element() as HTMLInputElement;
}

async function shownCalendar(): Promise<HTMLElement> {
    const calendar = page.getByRole("dialog");
    await expect.element(calendar).toBeVisible();
    const element = calendar.element() as HTMLElement;
    // The calendar is positioned in a frame after it opens; wait until it stops moving.
    let last = "";
    await expect
        .poll(() => {
            const now = JSON.stringify(rect(element));
            const stable = now === last;
            last = now;
            return stable;
        })
        .toBe(true);
    return element;
}

function day(label: string): ReturnType<typeof page.getByRole> {
    return page.getByRole("gridcell", { name: `Choose ${label}` });
}

describe("Date time picker", () => {
    test("the calendar button opens the calendar under the input, aligned to its left edge", async () => {
        const screen = await renderPicker(pickerProps(new Date(2026, 2, 10)), { top: 100, left: 400 });

        await screen.getByRole("button", { name: "Show calendar" }).click();

        const calendar = await shownCalendar();
        await expect.element(screen.getByRole("textbox")).toHaveFocus();
        expect(rect(calendar).top).toBeCloseTo(rect(input(screen)).bottom + GAP, 0);
        expect(rect(calendar).left).toBeCloseTo(rect(input(screen)).left, 0);
        await expect.element(day("Tuesday, March 10th, 2026")).toHaveAttribute("aria-selected", "true");
    });

    test("opens the calendar above the input and inside the viewport near its bottom-right corner", async () => {
        const screen = await renderPicker(pickerProps(new Date(2026, 2, 10)), { bottom: 10, right: 10 });

        await screen.getByRole("textbox").click();

        const calendar = await shownCalendar();
        expect(rect(calendar).bottom).toBeCloseTo(rect(input(screen)).top - GAP, 0);
        expect(rect(calendar).top).toBeGreaterThanOrEqual(0);
        expect(rect(calendar).right).toBeLessThanOrEqual(VIEWPORT.width);
        await expect.element(page.getByRole("dialog")).toBeInViewport({ ratio: 1 });
    });

    test("clicking a day shows it in the input and passes it to On change", async () => {
        const props = pickerProps(new Date(2026, 2, 10));
        const screen = await renderPicker(props, { top: 100, left: 400 });
        await screen.getByRole("textbox").click();
        await shownCalendar();

        await day("Monday, March 16th, 2026").click();

        await expect.element(screen.getByRole("textbox")).toHaveValue("03/16/2026");
        expect(props.onChange!.execute).toHaveBeenCalledWith({ startDate: new Date(2026, 2, 16), endDate: undefined });
        await expect.element(day("Monday, March 16th, 2026")).toHaveAttribute("aria-selected", "true");
    });

    test("moves through the days with the arrow keys and picks one with Enter", async () => {
        const props = pickerProps(new Date(2026, 2, 10));
        const screen = await renderPicker(props, { top: 100, left: 400 });
        await screen.getByRole("textbox").click();
        await shownCalendar();

        await userEvent.keyboard("{ArrowDown}");
        await expect.element(day("Tuesday, March 10th, 2026")).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}{ArrowDown}");
        await expect.element(day("Wednesday, March 18th, 2026")).toHaveFocus();
        await userEvent.keyboard("{Enter}");

        await expect.element(screen.getByRole("textbox")).toHaveValue("03/18/2026");
        expect(props.onChange!.execute).toHaveBeenLastCalledWith({
            startDate: new Date(2026, 2, 18),
            endDate: undefined
        });
    });

    test("typing a date moves the calendar to it and passes it to On change", async () => {
        const props = pickerProps(new Date(2026, 2, 10));
        const screen = await renderPicker(props, { top: 100, left: 400 });
        await screen.getByRole("textbox").click();
        await shownCalendar();

        await userEvent.fill(screen.getByRole("textbox"), "04/20/2026");

        await expect.element(day("Monday, April 20th, 2026")).toHaveAttribute("aria-selected", "true");
        expect(props.onChange!.execute).toHaveBeenLastCalledWith({
            startDate: new Date(2026, 3, 20),
            endDate: undefined
        });
    });

    // Known bug: the widget never calls setValue on the Value attribute; a picked date only reaches On change.
    test.fails("writes the picked day to the Value attribute", async () => {
        const props = pickerProps(new Date(2026, 2, 10));
        const screen = await renderPicker(props, { top: 100, left: 400 });
        await screen.getByRole("textbox").click();
        await shownCalendar();

        await day("Monday, March 16th, 2026").click();

        await expect.element(screen.getByRole("textbox")).toHaveValue("03/16/2026");
        expect(props.dateAttribute.setValue).toHaveBeenCalledWith(new Date(2026, 2, 16));
    });

    // Known bug: an empty picker selects `new Date()` (useSetupProps), so a picked day carries the current time of day.
    test.fails("picking a day in an empty picker passes that day at midnight", async () => {
        const props = pickerProps(undefined);
        const screen = await renderPicker(props, { top: 100, left: 400 });
        await screen.getByRole("textbox").click();
        await shownCalendar();
        const today = new Date();

        await page.getByRole("gridcell", { name: /15th/ }).click();

        expect(props.onChange!.execute).toHaveBeenCalledWith({
            startDate: new Date(today.getFullYear(), today.getMonth(), 15),
            endDate: undefined
        });
    });

    // Known bug: an empty Value shows today's date (useSetupProps falls back to `new Date()`), hiding the placeholder.
    test.fails("an empty value shows the placeholder", async () => {
        const screen = await renderPicker(pickerProps(undefined), { top: 100, left: 400 });

        await expect.element(screen.getByRole("textbox")).toHaveAttribute("placeholder", "Pick a date");
        expect(input(screen).value).toBe("");
    });
});
