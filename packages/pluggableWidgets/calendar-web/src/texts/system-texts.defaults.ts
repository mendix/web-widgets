import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/CalendarProps";

/** The en_US system texts declared in Calendar.xml. */
export const calendarTextDefaults: SystemTextDefaults<Translations> = {
    todayCaption: "Today",
    previousButtonLabel: "Previous",
    nextButtonLabel: "Next",
    dayViewCaption: "Day",
    weekViewCaption: "Week",
    workWeekViewCaption: "Custom",
    monthViewCaption: "Month",
    agendaViewCaption: "Agenda",
    yearViewCaption: "Year",
    allDayText: "All Day",
    agendaDateHeader: "Date",
    agendaTimeHeader: "Time",
    agendaEventHeader: "Event",
    noEventsInRangeMessage: "There are no events in this range.",
    showMoreCaption: "+{1} more",
    untitledEventTitle: "Untitled Event",
    yearDayNoEventsLabel: "{1}, no events",
    yearDaySingleEventLabel: "{1}, 1 event",
    yearDayEventsLabel: "{1}, {2} events"
};
