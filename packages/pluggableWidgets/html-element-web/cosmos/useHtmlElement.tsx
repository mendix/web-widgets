import { ActionValue, ListActionValue, ListExpressionValue, ListWidgetValue, ObjectItem } from "mendix";
import { CSSProperties, ReactNode, useCallback, useMemo, useState } from "react";
import { dynamic, list, obj } from "@mendix/widget-plugin-test-utils";
import type {
    AttributesType,
    EventNameEnum,
    EventsType,
    HTMLElementContainerProps,
    TagContentModeEnum,
    TagNameEnum
} from "../typings/HTMLElementProps";

/** One object of the data source, for the pages that repeat the element. */
export interface Row {
    id: string;
    title: string;
    note: string;
    url: string;
}

export const rows: Row[] = [
    { id: "1", title: "Getting started", note: "Install the widget", url: "https://docs.mendix.com/#getting-started" },
    { id: "2", title: "Attributes", note: "Add HTML attributes", url: "https://docs.mendix.com/#attributes" },
    { id: "3", title: "Events", note: "Run an action", url: "https://docs.mendix.com/#events" }
];

export interface LogEntry {
    id: number;
    text: string;
}

export interface AttributeSetup {
    name: string;
    /** A function gives each repeated element its own value. */
    value: string | ((row: Row) => string);
    type?: "expression" | "template";
}

export interface EventSetup {
    name: EventNameEnum;
    preventDefault?: boolean;
    stopPropagation?: boolean;
    /** `run` writes to the log, `blocked` is an action that cannot run, `none` leaves the action empty. */
    action?: "run" | "blocked" | "none";
}

export interface ElementOptions {
    tagName?: TagNameEnum;
    tagNameCustom?: string;
    mode?: TagContentModeEnum;
    /** The HTML of the HTML content. */
    html?: string;
    htmlStatus?: "available" | "loading" | "unavailable";
    /** The widgets in the container content. */
    content?: ReactNode;
    attributes?: AttributeSetup[];
    events?: EventSetup[];
    className?: string;
    style?: CSSProperties;
    /** The sanitization configuration, as the JSON text a developer types. */
    sanitization?: string;
    repeat?: boolean;
    repeatRows?: Row[];
    repeatStatus?: "available" | "loading";
    /** The HTML of each repeated element, in HTML mode. */
    rowHtml?: (row: Row) => string;
    /** The widgets of each repeated element, in container mode. */
    rowContent?: (row: Row) => ReactNode;
}

function unavailableAction(canExecute: boolean, execute: () => void): ActionValue {
    return { canExecute, isExecuting: false, execute };
}

/** The widget's props, the way a Mendix app passes them, with the actions it runs written to a log. */
export function useHtmlElement({
    tagName = "div",
    tagNameCustom = "",
    mode = "container",
    html = "",
    htmlStatus = "available",
    content = null,
    attributes = [],
    events = [],
    className = "",
    style,
    sanitization = "",
    repeat = false,
    repeatRows = rows,
    repeatStatus = "available",
    rowHtml = row => row.title,
    rowContent = row => row.title
}: ElementOptions = {}): { props: HTMLElementContainerProps; log: LogEntry[]; clear: () => void } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const record = useCallback((text: string) => setLog(entries => [...entries, { id: entries.length + 1, text }]), []);
    const clear = useCallback(() => setLog([]), []);

    const items = useMemo(() => repeatRows.map(row => obj(row.id)), [repeatRows]);
    const rowOf = useCallback(
        (item: ObjectItem): Row => repeatRows.find(row => `obj_${row.id}` === item.id) ?? repeatRows[0],
        [repeatRows]
    );

    const props = useMemo((): HTMLElementContainerProps => {
        const attributeSetups: AttributesType[] = attributes.map(({ name, value, type = "expression" }) => {
            const single = typeof value === "string" ? dynamic.available(value) : undefined;
            const perRow = {
                get: (item: ObjectItem) => dynamic.available(typeof value === "string" ? value : value(rowOf(item)))
            } as ListExpressionValue<string>;
            return {
                attributeName: name,
                attributeValueType: type,
                ...(type === "expression"
                    ? { attributeValueExpression: single, attributeValueExpressionRepeat: perRow }
                    : { attributeValueTemplate: single, attributeValueTemplateRepeat: perRow })
            };
        });

        const eventSetups: EventsType[] = events.map(
            ({ name, preventDefault = false, stopPropagation = false, action = "run" }) => {
                const make = (row?: Row): ActionValue =>
                    unavailableAction(action !== "blocked", () =>
                        record(row ? `${name} ran for "${row.title}"` : `${name} ran`)
                    );
                const perRow = { get: (item: ObjectItem) => make(rowOf(item)) } as ListActionValue;
                return {
                    eventName: name,
                    eventAction: action === "none" ? undefined : make(),
                    eventActionRepeat: action === "none" ? undefined : perRow,
                    eventStopPropagation: stopPropagation,
                    eventPreventDefault: preventDefault
                };
            }
        );

        const htmlValue =
            htmlStatus === "loading"
                ? dynamic.loading<string>()
                : htmlStatus === "unavailable"
                  ? dynamic.unavailable<string>()
                  : dynamic.available(html);

        return {
            name: "htmlElement1",
            class: className,
            style,
            tagName,
            tagNameCustom,
            tagUseRepeat: repeat,
            tagContentRepeatDataSource: repeat && repeatStatus === "loading" ? list.loading() : list(items),
            tagContentMode: mode,
            tagContentHTML: htmlValue,
            tagContentContainer: content,
            tagContentRepeatHTML: {
                get: (item: ObjectItem) => dynamic.available(rowHtml(rowOf(item)))
            } as ListExpressionValue<string>,
            tagContentRepeatContainer: { get: (item: ObjectItem) => rowContent(rowOf(item)) } as ListWidgetValue,
            attributes: attributeSetups,
            events: eventSetups,
            sanitizationConfigFull: sanitization
        };
    }, [
        attributes,
        events,
        className,
        style,
        tagName,
        tagNameCustom,
        mode,
        html,
        htmlStatus,
        content,
        sanitization,
        repeat,
        repeatStatus,
        items,
        rowOf,
        rowHtml,
        rowContent,
        record
    ]);

    return { props, log, clear };
}
