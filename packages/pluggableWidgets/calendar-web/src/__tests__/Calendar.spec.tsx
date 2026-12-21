import { render, screen } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic, ListValueBuilder } from "@mendix/widget-plugin-test-utils";

import { CalendarContainerProps } from "../../typings/CalendarProps";
import MxCalendar from "../Calendar";
import { CalendarPropsBuilder } from "../helpers/CalendarPropsBuilder";
import { calendarTextDefaults } from "../texts/system-texts.defaults";

const defaultTexts = mockTexts(calendarTextDefaults);

// Mock react-big-calendar to avoid View.title issues
jest.mock("react-big-calendar", () => {
    const originalModule = jest.requireActual("react-big-calendar");
    return {
        ...originalModule,
        Calendar: (mockProps: any) => {
            const {
                children,
                defaultView,
                defaultDate,
                culture,
                resizable,
                selectable,
                showAllEvents,
                showMultiDayTimes,
                min,
                max,
                events,
                step,
                timeslots,
                ...domProps
            } = mockProps;

            return (
                <div
                    data-testid="mock-calendar"
                    data-default-view={defaultView}
                    data-default-date={defaultDate?.toISOString()}
                    data-culture={culture}
                    data-resizable={resizable}
                    data-selectable={selectable}
                    data-show-all-events={showAllEvents}
                    data-show-multi-day-times={showMultiDayTimes}
                    data-min={min?.toISOString()}
                    data-max={max?.toISOString()}
                    data-events-count={events?.length ?? 0}
                    data-step={step}
                    data-timeslots={timeslots}
                    {...domProps}
                >
                    {children}
                </div>
            );
        },
        dateFnsLocalizer: () => ({
            format: jest.fn(),
            parse: jest.fn(),
            startOfWeek: jest.fn(),
            getDay: jest.fn()
        }),
        Views: {
            MONTH: "month",
            WEEK: "week",
            WORK_WEEK: "work_week",
            DAY: "day",
            AGENDA: "agenda"
        }
    };
});

jest.mock("react-big-calendar/lib/addons/dragAndDrop", () => {
    return jest.fn(Component => Component);
});

const customViewProps: CalendarContainerProps = {
    name: "calendar-test",
    class: "calendar-class",
    tabIndex: 0,
    texts: defaultTexts,
    databaseDataSource: new ListValueBuilder().withItems([]).build(),
    titleType: "attribute",
    view: "custom",
    defaultViewStandard: "month",
    defaultViewCustom: "work_week",
    yearDayClickViewStandard: "day",
    yearDayClickViewCustom: "day",
    editable: dynamic.available(true),
    showEventDate: dynamic.available(true),
    widthUnit: "percentage",
    width: 100,
    heightUnit: "pixels",
    height: 400,
    minHour: 0,
    maxHour: 24,
    minHeightUnit: "pixels",
    minHeight: 400,
    maxHeightUnit: "none",
    maxHeight: 400,
    overflowY: "auto",
    customViewShowSunday: false,
    customViewShowMonday: true,
    customViewShowTuesday: true,
    customViewShowWednesday: true,
    customViewShowThursday: true,
    customViewShowFriday: true,
    customViewShowSaturday: false,
    showAllEvents: true,
    showMultiDayTimes: true,
    step: 60,
    timeslots: 2,
    toolbarItems: [],
    topBarDateFormat: undefined
};

beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2025-04-28T12:00:00Z"));
});

afterAll(() => {
    jest.useRealTimers();
});

describe("Calendar", () => {
    it("renders correctly with basic props", () => {
        const calendar = render(<MxCalendar {...customViewProps} />);
        expect(calendar.container.firstChild).toMatchSnapshot();
    });

    it("renders with correct class name", () => {
        const { container } = render(<MxCalendar {...customViewProps} />);
        expect(container.querySelector(".widget-calendar")).toBeTruthy();
        expect(container.querySelector(".calendar-class")).toBeTruthy();
    });

    it("passes step and timeslots to the calendar", () => {
        const { getByTestId } = render(<MxCalendar {...customViewProps} />);
        const calendar = getByTestId("mock-calendar");
        expect(calendar.getAttribute("data-step")).toBe("60");
        expect(calendar.getAttribute("data-timeslots")).toBe("2");
    });

    it("renders loading bar when startDateAttribute is loading", () => {
        const props = {
            ...customViewProps,
            startDateAttribute: {
                status: "loading"
            } as any
        };

        const { container } = render(<MxCalendar {...props} />);

        expect(container.querySelector(".widget-calendar-loading-bar")).toBeTruthy();
        expect(container.querySelector("progress.widget-calendar-loading-bar")).toBeTruthy();
        expect(screen.queryByTestId("mock-calendar")).toBeFalsy();
    });

    it("renders calendar when startDateAttribute is available", () => {
        const props = {
            ...customViewProps,
            startDateAttribute: {
                status: "available",
                value: new Date("2025-05-01T00:00:00.000Z")
            } as any
        };

        render(<MxCalendar {...props} />);

        expect(screen.getByTestId("mock-calendar")).toBeTruthy();
        expect(screen.queryByRole("progressbar")).toBeFalsy();
    });

    it("renders calendar when startDateAttribute is unavailable", () => {
        const props = {
            ...customViewProps,
            startDateAttribute: {
                status: "unavailable"
            } as any
        };

        render(<MxCalendar {...props} />);

        expect(screen.getByTestId("mock-calendar")).toBeTruthy();
        expect(screen.queryByRole("progressbar")).toBeFalsy();
    });

    it("renders calendar when startDateAttribute is undefined", () => {
        render(<MxCalendar {...customViewProps} startDateAttribute={undefined} />);

        expect(screen.getByTestId("mock-calendar")).toBeTruthy();
        expect(screen.queryByRole("progressbar")).toBeFalsy();
    });

    it("passes defaultDate from startDateAttribute value", () => {
        const defaultDate = new Date("2025-06-10T08:30:00.000Z");
        const props = {
            ...customViewProps,
            startDateAttribute: {
                status: "available",
                value: defaultDate
            } as any
        };

        render(<MxCalendar {...props} />);

        expect(screen.getByTestId("mock-calendar").getAttribute("data-default-date")).toBe("2025-06-10T08:30:00.000Z");
    });
});

describe("CalendarPropsBuilder validation", () => {
    const mockLocalizer = {
        format: jest.fn(),
        parse: jest.fn(),
        startOfWeek: jest.fn(),
        getDay: jest.fn(),
        messages: {}
    } as any;

    const buildWithStepTimeslots = (
        step: number,
        timeslots: number
    ): ReturnType<typeof CalendarPropsBuilder.prototype.build> => {
        const props = { ...customViewProps, step, timeslots };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        return builder.build(mockLocalizer, "en");
    };

    it("clamps step=0 to 1", () => {
        const result = buildWithStepTimeslots(0, 2);
        expect(result.step).toBe(1);
        expect(result.timeslots).toBe(2);
    });

    it("clamps negative step to 1", () => {
        const result = buildWithStepTimeslots(-5, 1);
        expect(result.step).toBe(1);
    });

    it("clamps step above 60 to 60", () => {
        const result = buildWithStepTimeslots(100, 1);
        expect(result.step).toBe(60);
    });

    it("clamps timeslots=0 to 1", () => {
        const result = buildWithStepTimeslots(30, 0);
        expect(result.timeslots).toBe(1);
    });

    it("clamps timeslots above 4 to 4", () => {
        const result = buildWithStepTimeslots(30, 100);
        expect(result.timeslots).toBe(4);
    });

    it("preserves boundary values (step=1, timeslots=1)", () => {
        const result = buildWithStepTimeslots(1, 1);
        expect(result.step).toBe(1);
        expect(result.timeslots).toBe(1);
    });

    it("preserves upper boundary values (step=60, timeslots=4)", () => {
        const result = buildWithStepTimeslots(60, 4);
        expect(result.step).toBe(60);
        expect(result.timeslots).toBe(4);
    });

    it("accepts valid step and timeslots without clamping", () => {
        const result = buildWithStepTimeslots(30, 2);
        expect(result.step).toBe(30);
        expect(result.timeslots).toBe(2);
    });

    const buildWithToolbarItems = (
        itemTypes: string[],
        yearDayClickView: CalendarContainerProps["yearDayClickViewCustom"] = "day"
    ): ReturnType<typeof CalendarPropsBuilder.prototype.build> => {
        const props = {
            ...customViewProps,
            yearDayClickViewCustom: yearDayClickView,
            toolbarItems: itemTypes.map(itemType => ({
                itemType,
                position: "right",
                renderMode: "button",
                buttonStyle: "default"
            }))
        } as any;
        return new CalendarPropsBuilder(props, defaultTexts).build(mockLocalizer, "en");
    };

    it("does not register a day view purely because year is enabled (no phantom registration)", () => {
        // Year view no longer force-registers day. With year+month configured and the
        // day-click target left at its "day" default (which is NOT enabled here), day
        // stays unregistered — the drill-down is disabled instead.
        const views = buildWithToolbarItems(["year", "month"]).views as Record<string, unknown>;
        expect(views.day).toBe(false);
        expect(views.year).toBeTruthy();
    });

    it("does not register day view in custom mode when neither day nor year is configured", () => {
        const views = buildWithToolbarItems(["month", "week"]).views as Record<string, unknown>;
        expect(views.day).toBe(false);
    });

    it("keeps day registered when a day toolbar item is configured alongside year", () => {
        const views = buildWithToolbarItems(["year", "day"]).views as Record<string, unknown>;
        expect(views.day).toBe(true);
        expect(views.year).toBeTruthy();
    });

    it("does not register a view just because it is the year day-click target", () => {
        // Choosing month as the day-click target must NOT register month unless the author
        // added a month toolbar item — the target is constrained to already-enabled views.
        const views = buildWithToolbarItems(["year", "week"], "month").views as Record<string, unknown>;
        expect(views.month).toBe(false);
    });

    const buildStandard = (
        yearDayClickViewStandard: CalendarContainerProps["yearDayClickViewStandard"]
    ): ReturnType<typeof CalendarPropsBuilder.prototype.build> => {
        const props = { ...customViewProps, view: "standard", yearDayClickViewStandard } as any;
        return new CalendarPropsBuilder(props, defaultTexts).build(mockLocalizer, "en");
    };

    it("resolves the standard-mode day-click view against the fixed day/week/month set", () => {
        // Standard mode always enables day/week/month/year, so a standard target of "month"
        // is honored: month is a registered view and the year view is available to drill from.
        const views = buildStandard("month").views as Record<string, unknown>;
        expect(views.month).toBe(true);
        expect(views.year).toBeTruthy();
    });
});

describe("CalendarPropsBuilder column header formats", () => {
    const buildFormats = (toolbarItems: CalendarContainerProps["toolbarItems"], activeView?: string): any => {
        const localizer = {
            format: jest.fn((_date: Date, pattern: string) => pattern),
            parse: jest.fn(),
            startOfWeek: jest.fn(),
            getDay: jest.fn(),
            messages: {}
        } as any;
        const builder = new CalendarPropsBuilder({ ...customViewProps, toolbarItems }, defaultTexts);
        const built = builder.build(localizer, "en", activeView as any);
        return { formats: built.formats, view: built.view, localizer };
    };

    const toolbarItem = (
        itemType: string,
        overrides: Partial<CalendarContainerProps["toolbarItems"][number]> = {}
    ): CalendarContainerProps["toolbarItems"][number] =>
        ({
            itemType,
            position: "left",
            renderMode: "button",
            buttonStyle: "default",
            ...overrides
        }) as any;

    it("wires 'Header day format' on a day item into RBC dayFormat (the column header)", () => {
        const { formats, localizer } = buildFormats([
            toolbarItem("day", { customViewHeaderDayFormat: dynamic.available("EE dd-MM") })
        ]);

        expect(typeof formats.dayFormat).toBe("function");
        formats.dayFormat(new Date("2025-04-28T12:00:00Z"), "en", localizer);
        expect(localizer.format).toHaveBeenCalledWith(expect.any(Date), "EE dd-MM", "en");
    });

    it("wires 'Header day format' on a month item into RBC weekdayFormat", () => {
        const { formats, localizer } = buildFormats([
            toolbarItem("month", { customViewHeaderDayFormat: dynamic.available("EEEE") })
        ]);

        expect(typeof formats.weekdayFormat).toBe("function");
        formats.weekdayFormat(new Date("2025-04-28T12:00:00Z"), "en", localizer);
        expect(localizer.format).toHaveBeenCalledWith(expect.any(Date), "EEEE", "en");
    });

    it("resolves the shared dayFormat from whichever view is active, not a sibling view", () => {
        // Week and work_week both configured with their OWN, different "Header day format".
        // RBC shares a single `dayFormat` key across both (and day), so the builder must pick
        // the pattern that belongs to whatever view is actually on screen (`activeView`).
        const items = [
            toolbarItem("day", { customViewHeaderDayFormat: dynamic.available("dd") }),
            toolbarItem("week", { customViewHeaderDayFormat: dynamic.available("EE dd-MM") }),
            toolbarItem("work_week", { customViewHeaderDayFormat: dynamic.available("MMM dd") })
        ];

        const week = buildFormats(items, "week");
        week.formats.dayFormat(new Date("2025-04-28T12:00:00Z"), "en", week.localizer);
        expect(week.localizer.format).toHaveBeenCalledWith(expect.any(Date), "EE dd-MM", "en");

        const workWeek = buildFormats(items, "work_week");
        workWeek.formats.dayFormat(new Date("2025-04-28T12:00:00Z"), "en", workWeek.localizer);
        expect(workWeek.localizer.format).toHaveBeenCalledWith(expect.any(Date), "MMM dd", "en");

        const day = buildFormats(items, "day");
        day.formats.dayFormat(new Date("2025-04-28T12:00:00Z"), "en", day.localizer);
        expect(day.localizer.format).toHaveBeenCalledWith(expect.any(Date), "dd", "en");
    });

    it("falls back to RBC's default when the active view (work_week) has no pattern of its own", () => {
        // Regression: work_week previously inherited week's pattern instead of falling back.
        // week HAS a custom pattern, work_week does NOT — while work_week is active, dayFormat
        // must stay unset so RBC's own default ("dd eee") is used, not week's pattern.
        const { formats } = buildFormats(
            [
                toolbarItem("week", { customViewHeaderDayFormat: dynamic.available("EE dd-MM") }),
                toolbarItem("work_week")
            ],
            "work_week"
        );

        expect(formats.dayFormat).toBeUndefined();
    });

    it("leaves dayFormat/weekdayFormat unset when no header format is configured (RBC defaults preserved)", () => {
        const { formats } = buildFormats([toolbarItem("day"), toolbarItem("month")], "day");

        expect(formats.dayFormat).toBeUndefined();
        expect(formats.weekdayFormat).toBeUndefined();
    });

    it("wires 'Time gutter format' on a day item into RBC timeGutterFormat", () => {
        const { formats, localizer } = buildFormats([
            toolbarItem("day", { customViewGutterTimeFormat: dynamic.available("HH:mm") })
        ]);

        expect(typeof formats.timeGutterFormat).toBe("function");
        formats.timeGutterFormat(new Date("2025-04-28T14:00:00Z"), "en", localizer);
        expect(localizer.format).toHaveBeenCalledWith(expect.any(Date), "HH:mm", "en");
    });
});

describe("CalendarPropsBuilder showMultiDayTimes", () => {
    const mockLocalizer = {
        format: jest.fn(),
        parse: jest.fn(),
        startOfWeek: jest.fn(),
        getDay: jest.fn(),
        messages: {}
    } as any;

    it("passes showMultiDayTimes=true to calendar props", () => {
        const props = { ...customViewProps, showMultiDayTimes: true };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        const result = builder.build(mockLocalizer, "en");
        expect(result.showMultiDayTimes).toBe(true);
    });

    it("passes showMultiDayTimes=false to calendar props", () => {
        const props = { ...customViewProps, showMultiDayTimes: false };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        const result = builder.build(mockLocalizer, "en");
        expect(result.showMultiDayTimes).toBe(false);
    });
});

describe("CalendarPropsBuilder multi-day time formats", () => {
    const mockLocalizer = {
        format: jest.fn((date: Date, pattern: string, _culture: string) => {
            // Simulate locale-aware formatting using the pattern
            const hours = date.getHours();
            const minutes = date.getMinutes().toString().padStart(2, "0");
            return `${hours}:${minutes} (${pattern})`;
        }),
        parse: jest.fn(),
        startOfWeek: jest.fn(),
        getDay: jest.fn(),
        messages: {}
    } as any;

    const buildWithTimeFormat = (timeFormatValue: string) => {
        const props = {
            ...customViewProps,
            timeFormat: dynamic.available(timeFormatValue)
        };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        return builder.build(mockLocalizer, "en");
    };

    it("sets eventTimeRangeStartFormat using the configured time pattern", () => {
        const result = buildWithTimeFormat("HH:mm");
        const start = new Date("2025-04-28T22:00:00Z");
        const end = new Date("2025-04-29T02:00:00Z");

        expect(result.formats!.eventTimeRangeStartFormat).toBeDefined();
        const label = (result.formats!.eventTimeRangeStartFormat as Function)({ start, end }, "en", mockLocalizer);
        expect(label).toContain("HH:mm");
        expect(label).toMatch(/– $/);
    });

    it("sets eventTimeRangeEndFormat using the configured time pattern", () => {
        const result = buildWithTimeFormat("HH:mm");
        const start = new Date("2025-04-28T22:00:00Z");
        const end = new Date("2025-04-29T02:00:00Z");

        expect(result.formats!.eventTimeRangeEndFormat).toBeDefined();
        const label = (result.formats!.eventTimeRangeEndFormat as Function)({ start, end }, "en", mockLocalizer);
        expect(label).toContain("HH:mm");
        expect(label).toMatch(/^ – /);
    });

    it("uses the same pattern for eventTimeRangeFormat, start, and end formats", () => {
        const result = buildWithTimeFormat("h:mm a");
        const start = new Date("2025-04-28T22:00:00Z");
        const end = new Date("2025-04-29T02:00:00Z");

        const rangeLabel = (result.formats!.eventTimeRangeFormat as Function)({ start, end }, "en", mockLocalizer);
        const startLabel = (result.formats!.eventTimeRangeStartFormat as Function)({ start, end }, "en", mockLocalizer);
        const endLabel = (result.formats!.eventTimeRangeEndFormat as Function)({ start, end }, "en", mockLocalizer);

        // All three should use the same "h:mm a" pattern passed to localizer.format
        expect(rangeLabel).toContain("h:mm a");
        expect(startLabel).toContain("h:mm a");
        expect(endLabel).toContain("h:mm a");
    });

    it("does not set start/end formats when no timeFormat is configured", () => {
        const props = { ...customViewProps, timeFormat: undefined };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        const result = builder.build(mockLocalizer, "en");

        expect(result.formats!.eventTimeRangeStartFormat).toBeUndefined();
        expect(result.formats!.eventTimeRangeEndFormat).toBeUndefined();
    });
});

describe("CalendarPropsBuilder showEventDate hides multi-day formats", () => {
    const mockLocalizer = {
        format: jest.fn((_date: Date, pattern: string) => `formatted(${pattern})`),
        parse: jest.fn(),
        startOfWeek: jest.fn(),
        getDay: jest.fn(),
        messages: {}
    } as any;

    it("blanks eventTimeRangeStartFormat when showEventDate=false", () => {
        const props = {
            ...customViewProps,
            showEventDate: dynamic.available(false),
            timeFormat: dynamic.available("HH:mm")
        };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        const result = builder.build(mockLocalizer, "en");

        const label = (result.formats!.eventTimeRangeStartFormat as Function)(
            { start: new Date(), end: new Date() },
            "en",
            mockLocalizer
        );
        expect(label).toBe("");
    });

    it("blanks eventTimeRangeEndFormat when showEventDate=false", () => {
        const props = {
            ...customViewProps,
            showEventDate: dynamic.available(false),
            timeFormat: dynamic.available("HH:mm")
        };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        const result = builder.build(mockLocalizer, "en");

        const label = (result.formats!.eventTimeRangeEndFormat as Function)(
            { start: new Date(), end: new Date() },
            "en",
            mockLocalizer
        );
        expect(label).toBe("");
    });

    it("blanks eventTimeRangeFormat when showEventDate=false", () => {
        const props = {
            ...customViewProps,
            showEventDate: dynamic.available(false),
            timeFormat: dynamic.available("HH:mm")
        };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        const result = builder.build(mockLocalizer, "en");

        const label = (result.formats!.eventTimeRangeFormat as Function)(
            { start: new Date(), end: new Date() },
            "en",
            mockLocalizer
        );
        expect(label).toBe("");
    });

    it("preserves all time range formats when showEventDate=true", () => {
        const props = {
            ...customViewProps,
            showEventDate: dynamic.available(true),
            timeFormat: dynamic.available("p")
        };
        const builder = new CalendarPropsBuilder(props, defaultTexts);
        const result = builder.build(mockLocalizer, "en");

        const start = new Date("2025-04-28T22:00:00Z");
        const end = new Date("2025-04-29T02:00:00Z");

        const rangeLabel = (result.formats!.eventTimeRangeFormat as Function)({ start, end }, "en", mockLocalizer);
        const startLabel = (result.formats!.eventTimeRangeStartFormat as Function)({ start, end }, "en", mockLocalizer);
        const endLabel = (result.formats!.eventTimeRangeEndFormat as Function)({ start, end }, "en", mockLocalizer);

        expect(rangeLabel).not.toBe("");
        expect(startLabel).not.toBe("");
        expect(endLabel).not.toBe("");
    });
});
