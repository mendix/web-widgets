import type { ActionValue, EditableValue } from "mendix";
import { ReactElement, ReactNode, useCallback, useRef, useState } from "react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import CustomChart from "../src/CustomChart";
import type { CustomChartContainerProps } from "../typings/CustomChartProps";

export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
export const north = [12, 19, 14, 22, 27, 31];
export const south = [8, 11, 17, 15, 21, 24];

export const colors = { north: "#264ae5", south: "#ff8a00" };

/** Plotly settings are JSON text in the widget, so the pages write them as objects and turn them into text. */
export const json = (value: unknown): string => JSON.stringify(value);

export const linesData = [
    { type: "scatter", mode: "lines+markers", name: "North", x: months, y: north, line: { color: colors.north } },
    { type: "scatter", mode: "lines+markers", name: "South", x: months, y: south, line: { color: colors.south } }
];

export const barsData = [
    { type: "bar", name: "North", x: months, y: north, marker: { color: colors.north } },
    { type: "bar", name: "South", x: months, y: south, marker: { color: colors.south } }
];

export const titledLayout = {
    title: { text: "Revenue by month" },
    xaxis: { title: { text: "Month" } },
    yaxis: { title: { text: "Revenue (k)" } }
};

/** The widget's props with the settings of a new Custom chart in Studio Pro. */
export function chartProps(patch: Partial<CustomChartContainerProps> = {}): CustomChartContainerProps {
    return {
        name: "customChart1",
        class: "",
        dataStatic: "",
        sampleData: "",
        showPlaygroundSlot: false,
        layoutStatic: "",
        sampleLayout: "",
        configurationOptions: "",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 320,
        minHeightUnit: "none",
        minHeight: 250,
        maxHeightUnit: "none",
        maxHeight: 250,
        OverflowY: "auto",
        ...patch
    };
}

export type AttributeState = "available" | "loading" | "unavailable";

/** A text attribute as Mendix hands it over: a built value never changes, `setValue` asks for a new one. */
export function textAttribute(
    value: string | undefined,
    { state = "available", onSet }: { state?: AttributeState; onSet?: (value: string) => void } = {}
): EditableValue<string> {
    const builder = new EditableValueBuilder<string>().withValue(value);
    if (state === "loading") {
        builder.isLoading();
    } else if (state === "unavailable") {
        builder.isUnavailable();
    }
    const built = builder.build();
    return onSet ? { ...built, setValue: (next: string | undefined) => onSet(next ?? "") } : built;
}

export function action(onRun: () => void): ActionValue {
    return { canExecute: true, isExecuting: false, execute: onRun };
}

export interface LogEntry {
    id: number;
    text: string;
}

/** The actions the chart ran, newest first. */
export function useActionLog(): [LogEntry[], (text: string) => void] {
    const [log, setLog] = useState<LogEntry[]>([]);
    const add = useCallback((text: string) => setLog(current => [{ id: current.length + 1, text }, ...current]), []);
    return [log, add];
}

export function ActionLog({ log }: { log: LogEntry[] }): ReactElement {
    return (
        <ol className="proto-log" aria-label="Actions run by the chart">
            {log.length === 0 ? <li className="proto-log-empty">No action has run yet.</li> : null}
            {log.map(entry => (
                <li key={entry.id}>{entry.text}</li>
            ))}
        </ol>
    );
}

/** What the chart wrote to the event data attribute, as the attribute holds it. */
export function EventData({ value }: { value: string | undefined }): ReactElement {
    return (
        <pre className="proto-json" aria-label="Event data attribute">
            {value ? value : "The event data attribute is empty."}
        </pre>
    );
}

/** What a clicked point says in the event data attribute, in a few words. */
function pointOf(text: string | undefined): string {
    try {
        const { curveNumber, pointNumber } = JSON.parse(text ?? "") as { curveNumber: number; pointNumber: number };
        return ` The attribute already held curve ${curveNumber}, point ${pointNumber}.`;
    } catch {
        return " The attribute was empty.";
    }
}

/** Clicks and the event data attribute, as a page wires them. */
export function useEvents({ action: withAction, attribute }: { action?: boolean; attribute?: boolean }): {
    patch: Partial<CustomChartContainerProps>;
    log: LogEntry[];
    eventData: string | undefined;
} {
    const [log, add] = useActionLog();
    const [eventData, setEventData] = useState<string | undefined>(undefined);
    // A microflow reads the attribute of the object, which has the new value as soon as the widget sets it.
    const latestRef = useRef<string | undefined>(undefined);
    const patch: Partial<CustomChartContainerProps> = {
        onClick: withAction
            ? action(() => add(`On click ran.${attribute ? pointOf(latestRef.current) : ""}`))
            : undefined,
        eventDataAttribute: attribute
            ? textAttribute(eventData, {
                  onSet: next => {
                      latestRef.current = next;
                      setEventData(next);
                  }
              })
            : undefined
    };
    return { patch, log, eventData };
}

/** A page of the catalogue: a note and a chart. */
export function Demo({
    hint,
    patch,
    children
}: {
    hint: string;
    patch: Partial<CustomChartContainerProps>;
    children?: ReactNode;
}): ReactElement {
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <CustomChart {...chartProps(patch)} />
            {children}
        </div>
    );
}
