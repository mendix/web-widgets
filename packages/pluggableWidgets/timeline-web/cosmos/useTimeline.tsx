import {
    EditableValue,
    ListActionValue,
    ListValue,
    ListAttributeValue,
    ListWidgetValue,
    ObjectItem,
    WebIcon
} from "mendix";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import {
    dynamic,
    EditableValueBuilder,
    ListAttributeValueBuilder,
    listExp,
    listWidget
} from "@mendix/widget-plugin-test-utils";
import { events as sampleEvents, kindClasses, kindLabels, TimelineEvent } from "./events";
import type {
    GroupByDayOptionsEnum,
    GroupByKeyEnum,
    GroupByMonthOptionsEnum,
    TimelineContainerProps,
    UngroupedEventsPositionEnum
} from "../typings/TimelineProps";

export interface LogEntry {
    id: number;
    text: string;
}

export interface TimelineOptions {
    events?: TimelineEvent[];
    status?: "available" | "loading" | "unavailable";
    /** Which of the three text templates of the basic timeline have a value. */
    texts?: { title?: boolean; description?: boolean; time?: boolean };
    icon?: WebIcon;
    custom?: boolean;
    /** In the custom timeline, which regions the developer filled. */
    customRegions?: { icon?: boolean; groupHeader?: boolean };
    groupEvents?: boolean;
    groupByKey?: GroupByKeyEnum;
    groupByDayOptions?: GroupByDayOptionsEnum;
    groupByMonthOptions?: GroupByMonthOptionsEnum;
    ungroupedEventsPosition?: UngroupedEventsPositionEnum;
    /** `run` gives each event an On click action that writes to the log. */
    action?: "none" | "run";
    className?: string;
}

const en = (options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => new Intl.DateTimeFormat("en", options);

/** What the Mendix client's date formatter gives the patterns the widget asks for. */
function formatDate(value: Date | undefined, config: { type: string; pattern?: string }): string {
    if (!value) {
        return "";
    }
    if (config.type === "custom") {
        switch (config.pattern) {
            case "EEEE":
                return en({ weekday: "long" }).format(value);
            case "dd MMMM":
                return `${String(value.getDate()).padStart(2, "0")} ${en({ month: "long" }).format(value)}`;
            case "MMMM":
                return en({ month: "long" }).format(value);
            case "MMM YYYY":
                return `${en({ month: "short" }).format(value)} ${value.getFullYear()}`;
            case "YYYY":
                return String(value.getFullYear());
        }
    }
    return new Intl.DateTimeFormat("en-US").format(value);
}

const dateFormatter = {
    type: "datetime",
    format: (value?: Date) => formatDate(value, { type: "date" }),
    withConfig: (config: { type: string; pattern?: string }) => ({
        type: "datetime",
        format: (value?: Date) => formatDate(value, config)
    })
} as unknown as EditableValue<Date>["formatter"];

function groupAttributeOf(rowOf: (item: ObjectItem) => TimelineEvent): ListAttributeValue<Date> {
    const attribute = new ListAttributeValueBuilder<Date>().withId("date").withType("DateTime").build();
    attribute.get = item =>
        new EditableValueBuilder<Date>().withFormatter(dateFormatter).withValue(rowOf(item).date).isReadOnly().build();
    return attribute;
}

function initials(name: string): string {
    return name
        .split(" ")
        .map(part => part[0])
        .join("");
}

/**
 * The widgets a developer puts in the regions of the custom timeline. The Mendix client gives each region as an
 * element with the designed widgets as its children, so a region without content has no children.
 */
function customRegion(
    content: (event: TimelineEvent) => ReactNode,
    rowOf: (item: ObjectItem) => TimelineEvent
): ListWidgetValue {
    return listWidget(item => <>{content(rowOf(item))}</>);
}

/** The widget's props, with an On click action that adds a line to `log` each time the widget runs it. */
export function useTimeline({
    events = sampleEvents,
    status = "available",
    texts = {},
    icon,
    custom = false,
    customRegions = {},
    groupEvents = true,
    groupByKey = "day",
    groupByDayOptions = "dayName",
    groupByMonthOptions = "month",
    ungroupedEventsPosition = "end",
    action = "none",
    className = ""
}: TimelineOptions = {}): { props: TimelineContainerProps; log: LogEntry[] } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const { datasource, rowOf } = useInMemoryDatasource(events, {
        key: event => event.id,
        status: status as ListValue["status"]
    });
    // The widget never sets a limit, since it shows every item it gets, and the in-memory list starts with a limit of 0.
    useEffect(() => {
        if (datasource.limit !== events.length) {
            datasource.setLimit(events.length);
        }
    }, [datasource, events.length]);
    const run = useCallback(
        (event: TimelineEvent) =>
            setLog(entries => [
                ...entries,
                { id: entries.length + 1, text: `On click ran for "${event.title}" (${entries.length + 1})` }
            ]),
        []
    );
    const { title = true, description = true, time = true } = texts;
    const { icon: customIcon = true, groupHeader: customGroupHeader = true } = customRegions;
    const props = useMemo(
        (): TimelineContainerProps => ({
            name: "timeline1",
            class: className,
            tabIndex: undefined,
            data: datasource,
            customVisualization: custom,
            title: title ? listExp(item => rowOf(item).title) : undefined,
            description: description ? listExp(item => rowOf(item).description) : undefined,
            timeIndication: time ? listExp(item => rowOf(item).time) : undefined,
            icon: icon ? dynamic.available(icon) : undefined,
            groupEvents,
            groupAttribute: groupAttributeOf(rowOf),
            groupByKey,
            groupByDayOptions,
            groupByMonthOptions,
            ungroupedEventsPosition,
            customIcon: customIcon
                ? customRegion(
                      event => (
                          <span className={`timeline-avatar timeline-avatar-${event.kind}`} title={event.person}>
                              {initials(event.person)}
                          </span>
                      ),
                      rowOf
                  )
                : customRegion(() => null, rowOf),
            customGroupHeader: customGroupHeader
                ? customRegion(
                      event => (
                          <span className="timeline-group-header">
                              {event.date
                                  ? `Period: ${formatDate(event.date, { type: "custom", pattern: "MMM YYYY" })}`
                                  : "No date"}
                          </span>
                      ),
                      rowOf
                  )
                : undefined,
            customTitle: customRegion(
                event => (
                    <p className="widget-timeline-title">
                        {event.title}{" "}
                        <span className={`label ${kindClasses[event.kind]}`}>{kindLabels[event.kind]}</span>
                    </p>
                ),
                rowOf
            ),
            customEventDateTime: customRegion(
                event => <span className="timeline-time">{event.time || event.person}</span>,
                rowOf
            ),
            customDescription: customRegion(
                event => <p className="widget-timeline-description">{event.description}</p>,
                rowOf
            ),
            onClick:
                action === "none"
                    ? undefined
                    : ({
                          get: (item: ObjectItem) => ({
                              canExecute: true,
                              isExecuting: false,
                              execute: () => run(rowOf(item))
                          })
                      } as unknown as ListActionValue)
        }),
        [
            action,
            className,
            custom,
            customGroupHeader,
            customIcon,
            datasource,
            description,
            groupByDayOptions,
            groupByKey,
            groupByMonthOptions,
            groupEvents,
            icon,
            rowOf,
            run,
            time,
            title,
            ungroupedEventsPosition
        ]
    );
    return { props, log };
}
