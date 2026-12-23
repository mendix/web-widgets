import { ObjectItem } from "mendix";
import { Messages, CalendarProps as ReactCalendarProps } from "react-big-calendar";
import { withDragAndDropProps } from "react-big-calendar/lib/addons/dragAndDrop";

export interface CalendarEvent {
    title: string;
    start: Date;
    end: Date;
    allDay: boolean;
    color?: string;
    item: ObjectItem;
}

export type EventDropOrResize = {
    event: CalendarEvent;
    start: Date;
    end: Date;
};

export interface DragAndDropCalendarProps<TEvent extends object = Event, TResource extends object = object>
    extends ReactCalendarProps<TEvent, TResource>, withDragAndDropProps<TEvent, TResource> {}

/** RBC passes unknown message keys through to `localizer.messages`, which is how the custom year view gets its texts. */
export interface CalendarMessages extends Messages<CalendarEvent> {
    year: string;
    previous: string;
    next: string;
    showMore: (count: number) => string;
    yearDayLabel: (date: string, eventCount: number) => string;
}

export function calendarMessages(localizer: { messages: unknown }): CalendarMessages {
    return localizer.messages as CalendarMessages;
}
