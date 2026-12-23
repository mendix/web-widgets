import { render, screen, within } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic, list, listAttribute } from "@mendix/widget-plugin-test-utils";
import { CalendarContainerProps } from "../../typings/CalendarProps";
import MxCalendar from "../Calendar";
import { calendarTextDefaults } from "../texts/system-texts.defaults";

const dutch = mockTexts(calendarTextDefaults, {
    todayCaption: "Vandaag",
    dayViewCaption: "Dag",
    weekViewCaption: "Week",
    monthViewCaption: "Maand",
    agendaViewCaption: "Agenda",
    yearViewCaption: "Jaar",
    workWeekViewCaption: "Aangepast",
    noEventsInRangeMessage: "Er zijn geen afspraken in deze periode.",
    untitledEventTitle: "Afspraak zonder titel"
});

function props(overrides: Partial<CalendarContainerProps> = {}): CalendarContainerProps {
    return {
        name: "calendar1",
        class: "",
        texts: mockTexts(calendarTextDefaults),
        databaseDataSource: list(0),
        titleType: "attribute",
        view: "standard",
        defaultViewStandard: "month",
        defaultViewCustom: "month",
        yearDayClickViewStandard: "day",
        yearDayClickViewCustom: "day",
        editable: dynamic.available(false),
        showEventDate: dynamic.available(true),
        minHour: 0,
        maxHour: 24,
        showAllEvents: true,
        showMultiDayTimes: false,
        step: 30,
        timeslots: 1,
        toolbarItems: [],
        customViewShowMonday: true,
        customViewShowTuesday: true,
        customViewShowWednesday: true,
        customViewShowThursday: true,
        customViewShowFriday: true,
        customViewShowSaturday: false,
        customViewShowSunday: false,
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 580,
        minHeightUnit: "none",
        minHeight: 0,
        maxHeightUnit: "none",
        maxHeight: 0,
        overflowY: "auto",
        ...overrides
    };
}

const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

beforeAll(() => {
    (window as any).mx = {
        session: {
            sessionData: {
                locale: {
                    code: "en_US",
                    languageTag: "en-US",
                    firstDayOfWeek: 0,
                    dates: {
                        months,
                        abbreviatedMonths: months.map(m => m.slice(0, 3)),
                        weekdays,
                        shortWeekdays: weekdays.map(d => d.slice(0, 3)),
                        dayPeriods: ["AM", "PM"]
                    },
                    patterns: { date: "M/d/yyyy", time: "h:mm a", datetime: "M/d/yyyy, h:mm a" }
                }
            }
        }
    };
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-03-11T12:00:00Z"));
});

afterAll(() => {
    delete (window as any).mx;
    jest.useRealTimers();
});

describe("Calendar system texts", () => {
    it("shows the English defaults in the toolbar", () => {
        render(<MxCalendar {...props()} />);

        for (const name of ["Today", "Day", "Week", "Month", "Year"]) {
            expect(screen.getByRole("button", { name })).toBeTruthy();
        }
    });

    it("shows the translated toolbar captions", () => {
        render(<MxCalendar {...props({ texts: dutch })} />);

        for (const name of ["Vandaag", "Dag", "Week", "Maand", "Jaar"]) {
            expect(screen.getByRole("button", { name })).toBeTruthy();
        }
        expect(screen.queryByRole("button", { name: "Today" })).toBeNull();
    });

    it("shows the translated message of an empty agenda", () => {
        render(
            <MxCalendar
                {...props({
                    texts: dutch,
                    view: "custom",
                    defaultViewCustom: "agenda",
                    toolbarItems: [
                        { itemType: "agenda", position: "right", renderMode: "button", buttonStyle: "default" }
                    ]
                })}
            />
        );

        expect(screen.getByText("Er zijn geen afspraken in deze periode.")).toBeTruthy();
    });

    it("describes the year view days with the session's date format", () => {
        render(<MxCalendar {...props({ defaultViewStandard: "year" })} />);

        expect(screen.getByRole("button", { name: "Mar 11, 2026, no events" })).toBeTruthy();
    });

    it("describes the year view days in the Dutch date format in a Dutch session", () => {
        const english = (window as any).mx.session.sessionData.locale;
        (window as any).mx.session.sessionData.locale = {
            ...english,
            code: "nl_NL",
            languageTag: "nl-NL",
            firstDayOfWeek: 1,
            patterns: { date: "dd-MM-yyyy", time: "HH:mm", datetime: "dd-MM-yyyy, HH:mm" }
        };
        try {
            render(
                <MxCalendar
                    {...props({
                        defaultViewStandard: "year",
                        texts: mockTexts(calendarTextDefaults, { yearDayNoEventsLabel: "{1}, geen afspraken" })
                    })}
                />
            );

            expect(screen.getByRole("button", { name: "11 mrt 2026, geen afspraken" })).toBeTruthy();
        } finally {
            (window as any).mx.session.sessionData.locale = english;
        }
    });

    it("names the previous and next buttons", () => {
        render(
            <MxCalendar
                {...props({
                    texts: mockTexts(calendarTextDefaults, {
                        previousButtonLabel: "Vorige",
                        nextButtonLabel: "Volgende"
                    })
                })}
            />
        );

        expect(screen.getByRole("button", { name: "Vorige" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Volgende" })).toBeTruthy();
    });

    it("titles events with the translated untitled event text when no title is configured", () => {
        const datasource = list(1);
        const start = new Date("2026-03-11T09:00:00Z");
        render(
            <MxCalendar
                {...props({
                    texts: dutch,
                    databaseDataSource: datasource,
                    startAttribute: listAttribute(() => start),
                    endAttribute: listAttribute(() => new Date("2026-03-11T10:00:00Z"))
                })}
            />
        );

        const month = screen.getByRole("table", { name: "Month View" });
        expect(within(month).getByText("Afspraak zonder titel")).toBeTruthy();
        expect(within(month).queryByText("Untitled Event")).toBeNull();
    });
});
