import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { buildCalendarMessages } from "../calendar-messages";
import { calendarTextDefaults } from "../system-texts.defaults";

describe("buildCalendarMessages", () => {
    it("keeps the English texts react-big-calendar and the widget showed before", () => {
        const messages = buildCalendarMessages(mockTexts(calendarTextDefaults));

        expect(messages).toMatchObject({
            today: "Today",
            day: "Day",
            week: "Week",
            work_week: "Custom",
            month: "Month",
            agenda: "Agenda",
            year: "Year",
            allDay: "All Day",
            date: "Date",
            time: "Time",
            event: "Event",
            noEventsInRange: "There are no events in this range."
        });
        expect(messages.showMore(3)).toBe("+3 more");
    });

    it("puts the number of hidden events into the translated show more text", () => {
        const messages = buildCalendarMessages(mockTexts(calendarTextDefaults, { showMoreCaption: "+{1} meer" }));

        expect(messages.showMore(4)).toBe("+4 meer");
    });

    it("prefers the captions and agenda texts set on custom toolbar items", () => {
        const messages = buildCalendarMessages(
            mockTexts(calendarTextDefaults, { workWeekViewCaption: "Aangepast", allDayText: "Hele dag" }),
            [
                { itemType: "work_week", position: "right", renderMode: "button", caption: "Werkweek" },
                {
                    itemType: "agenda",
                    position: "right",
                    renderMode: "button",
                    customViewAllDayText: "Hele dag lang",
                    customViewTextHeaderDate: "Dag"
                }
            ]
        );

        expect(messages.work_week).toBe("Werkweek");
        expect(messages.allDay).toBe("Hele dag lang");
        expect(messages.date).toBe("Dag");
        expect(messages.time).toBe("Time");
    });
});
