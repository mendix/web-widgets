import { Big } from "big.js";
import type { ListActionValue, ListAttributeValue, ObjectItem } from "mendix";
import { ReactElement, ReactNode, useCallback, useState } from "react";
import {
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    obj
} from "@mendix/widget-plugin-test-utils";
import { TimeSeries } from "../src/TimeSeries";
import type { LinesType, TimeSeriesContainerProps } from "../typings/TimeSeriesProps";

export interface Visit {
    id: string;
    day: Date;
    channel: "Web" | "App";
    visits: number;
}

const day = (index: number): Date => new Date(Date.UTC(2026, 0, 1 + index));

/** Sixty days of visits through two channels: the same rows every page draws. */
export const visits: Visit[] = Array.from({ length: 60 }, (_, index) => [
    {
        id: `w${index}`,
        day: day(index),
        channel: "Web" as const,
        visits: 120 + Math.round(25 * Math.sin(index / 5)) + index
    },
    {
        id: `a${index}`,
        day: day(index),
        channel: "App" as const,
        visits: 70 + Math.round(15 * Math.cos(index / 4)) + Math.floor(index / 2)
    }
]).flat();

export const visitsOf = (channel: Visit["channel"], count = 60): Visit[] =>
    visits.filter(visit => visit.channel === channel).slice(0, count);

/** Twelve months of one reading each, to show a time axis that counts in months. */
export const monthly: Visit[] = Array.from({ length: 12 }, (_, index) => ({
    id: `m${index}`,
    day: new Date(Date.UTC(2025, index, 1)),
    channel: "Web" as const,
    visits: 300 + Math.round(80 * Math.sin(index / 2)) + index * 12
}));

/** Orders: several objects on the same day, so the aggregation function has something to combine. */
export const orders: Visit[] = [
    [1, 20],
    [1, 40],
    [2, 10],
    [2, 50],
    [2, 30],
    [3, 60],
    [4, 25],
    [4, 15],
    [5, 35],
    [5, 5]
].map(([index, amount], position) => ({
    id: `o${position}`,
    day: day(index),
    channel: "Web" as const,
    visits: amount
}));

export const dayLabel = (date: Date): string => date.toISOString().slice(0, 10);

/** A list attribute that answers per item, as a Mendix one does. */
function attribute<T extends string | Big | Date>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

export interface LineOptions {
    /** Text shown when a point is hovered. */
    tooltip?: (row: Visit) => string;
    /** Runs when a point is clicked, with the row the point stands for. */
    onClick?: (row: Visit) => void;
    aggregation?: LinesType["aggregationType"];
    interpolation?: LinesType["interpolation"];
    lineStyle?: LinesType["lineStyle"];
    lineColor?: string;
    markerColor?: string;
    fill?: boolean;
    fillColor?: string;
    customSeriesOptions?: string;
    /** The list has not arrived yet, as while a Mendix app is still loading it. */
    loading?: boolean;
}

function clickAction(rows: Visit[], items: ObjectItem[], onClick?: (row: Visit) => void): ListActionValue | undefined {
    if (!onClick) {
        return undefined;
    }
    return {
        get: item => ({
            canExecute: true,
            isExecuting: false,
            execute: () => onClick(rows[items.indexOf(item)])
        })
    } as ListActionValue;
}

function appearance(
    options: LineOptions
): Pick<
    LinesType,
    | "aggregationType"
    | "interpolation"
    | "lineStyle"
    | "lineColor"
    | "markerColor"
    | "enableFillArea"
    | "fillColor"
    | "customSeriesOptions"
> {
    return {
        aggregationType: options.aggregation ?? "none",
        interpolation: options.interpolation ?? "linear",
        lineStyle: options.lineStyle ?? "line",
        lineColor: options.lineColor ? dynamic.available(options.lineColor) : undefined,
        markerColor: options.markerColor ? dynamic.available(options.markerColor) : undefined,
        enableFillArea: options.fill ?? false,
        fillColor: options.fillColor ? dynamic.available(options.fillColor) : undefined,
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

/** A line with its own data source: one point per row, at the day of the row, with the visits of the row. */
export function staticLine(name: string, rows: Visit[], options: LineOptions = {}): LinesType {
    const items = rows.map(row => obj(`${name}-${row.id}`));
    const rowOf = (item: ObjectItem): Visit => rows[items.indexOf(item)];
    return {
        dataSet: "static",
        staticDataSource: options.loading ? list.loading() : list(items),
        staticName: dynamic.available(name),
        staticXAttribute: attribute(
            items,
            rows.map(row => row.day)
        ),
        staticYAttribute: attribute(
            items,
            rows.map(row => new Big(row.visits))
        ),
        staticTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        staticOnClickAction: clickAction(rows, items, options.onClick),
        ...appearance(options)
    };
}

/** One data source for all lines: the widget makes a line for each value of the group-by attribute. */
export function dynamicLine(rows: Visit[], options: LineOptions = {}): LinesType {
    const items = rows.map(row => obj(`row-${row.id}`));
    const rowOf = (item: ObjectItem): Visit => rows[items.indexOf(item)];
    return {
        dataSet: "dynamic",
        dynamicDataSource: list(items),
        groupByAttribute: attribute(
            items,
            rows.map(row => row.channel)
        ),
        dynamicName: listExpression(item => rowOf(item).channel),
        dynamicXAttribute: attribute(
            items,
            rows.map(row => row.day)
        ),
        dynamicYAttribute: attribute(
            items,
            rows.map(row => new Big(row.visits))
        ),
        dynamicTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        dynamicOnClickAction: clickAction(rows, items, options.onClick),
        ...appearance(options)
    };
}

/** The widget's props with the settings of a new Time series chart in Studio Pro. */
export function chartProps(
    lines: LinesType[],
    patch: Partial<TimeSeriesContainerProps> = {}
): TimeSeriesContainerProps {
    return {
        name: "timeSeries1",
        class: "",
        lines,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: true,
        showRangeSlider: true,
        gridLines: "none",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "percentageOfWidth",
        height: 75,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
        yAxisRangeMode: "tozero",
        ...patch
    };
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

export const describe = (row: Visit): string => `${row.channel}, ${dayLabel(row.day)}: ${row.visits}`;

/** A page of the catalogue: a note and a chart. The lines are made once, so the chart does not redraw by itself. */
export function Demo({
    hint,
    lines,
    patch,
    children
}: {
    hint: string;
    lines: () => LinesType[];
    patch?: Partial<TimeSeriesContainerProps>;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(lines);
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <TimeSeries {...chartProps(made, patch)} />
            {children}
        </div>
    );
}
