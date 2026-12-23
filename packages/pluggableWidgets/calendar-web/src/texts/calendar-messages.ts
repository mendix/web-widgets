import { SystemTexts } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/CalendarProps";
import { ResolvedToolbarItem } from "../components/Toolbar";
import { CalendarMessages } from "../utils/typings";

/**
 * The `messages` prop of react-big-calendar. Captions and agenda texts set on custom toolbar items
 * win over the system texts.
 */
export function buildCalendarMessages(
    texts: SystemTexts<Translations>,
    toolbarItems: ResolvedToolbarItem[] = []
): CalendarMessages {
    const byType = new Map(toolbarItems.map(item => [item.itemType, item]));
    const agenda = byType.get("agenda");
    return {
        today: texts.translate("todayCaption"),
        previous: texts.translate("previousButtonLabel"),
        next: texts.translate("nextButtonLabel"),
        day: texts.translate("dayViewCaption"),
        week: texts.translate("weekViewCaption"),
        work_week: byType.get("work_week")?.caption || texts.translate("workWeekViewCaption"),
        month: texts.translate("monthViewCaption"),
        agenda: texts.translate("agendaViewCaption"),
        year: texts.translate("yearViewCaption"),
        allDay: agenda?.customViewAllDayText || texts.translate("allDayText"),
        date: agenda?.customViewTextHeaderDate || texts.translate("agendaDateHeader"),
        time: agenda?.customViewTextHeaderTime || texts.translate("agendaTimeHeader"),
        event: agenda?.customViewTextHeaderEvent || texts.translate("agendaEventHeader"),
        noEventsInRange: texts.translate("noEventsInRangeMessage"),
        showMore: (count: number) => texts.translate("showMoreCaption", [`${count}`]),
        yearDayLabel: (date: string, eventCount: number) =>
            eventCount === 0
                ? texts.translate("yearDayNoEventsLabel", [date])
                : eventCount === 1
                  ? texts.translate("yearDaySingleEventLabel", [date])
                  : texts.translate("yearDayEventsLabel", [date, `${eventCount}`])
    };
}
