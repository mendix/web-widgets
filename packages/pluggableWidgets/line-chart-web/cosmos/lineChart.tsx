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
import { LineChart } from "../src/LineChart";
import type {
    AggregationTypeEnum,
    InterpolationEnum,
    LineChartContainerProps,
    LinesType,
    LineStyleEnum
} from "../typings/LineChartProps";

export interface Reading {
    id: string;
    /** The first day of the month, for a date axis. */
    month: Date;
    /** The month number, for a number axis. */
    n: number;
    /** The month name, for a text axis. */
    label: string;
    region: "North" | "South";
    amount: number;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const north = [30, 42, 38, 55, 61, 58];
const south = [20, 25, 33, 30, 41, 52];

const reading = (region: Reading["region"], amounts: number[]): Reading[] =>
    amounts.map((amount, index) => ({
        id: `${region[0].toLowerCase()}${index + 1}`,
        month: new Date(Date.UTC(2026, index, 1)),
        n: index + 1,
        label: months[index],
        region,
        amount
    }));

/** Monthly sales of two regions over six months: the same rows every page draws. */
export const readings: Reading[] = [...reading("North", north), ...reading("South", south)];

export const readingsOf = (region: Reading["region"]): Reading[] => readings.filter(entry => entry.region === region);

/** What the X axis shows: dates, numbers or text. */
export type XKind = "date" | "number" | "text";

const xValue = (row: Reading, kind: XKind): string | Date | Big =>
    kind === "date" ? row.month : kind === "number" ? new Big(row.n) : row.label;

/** A list attribute that answers per item, as a Mendix one does. */
function attribute<T extends string | boolean | Date | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

export interface LineOptions {
    /** Text shown when a point is hovered. */
    tooltip?: (row: Reading) => string;
    lineColor?: string;
    markerColor?: string;
    /** Runs when a point is clicked, with the row the point stands for. */
    onClick?: (row: Reading) => void;
    aggregation?: AggregationTypeEnum;
    interpolation?: InterpolationEnum;
    lineStyle?: LineStyleEnum;
    customSeriesOptions?: string;
    /** What the X axis shows. */
    x?: XKind;
    /** The list has not arrived yet, as while a Mendix app is still loading it. */
    loading?: boolean;
    /** The color of the line of a dynamic series comes from the group it is in. */
    colorByGroup?: boolean;
}

function clickAction(
    rows: Reading[],
    items: ObjectItem[],
    onClick?: (row: Reading) => void
): ListActionValue | undefined {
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

const common = (options: LineOptions): Pick<LinesType, "aggregationType" | "interpolation" | "lineStyle"> => ({
    aggregationType: options.aggregation ?? "none",
    interpolation: options.interpolation ?? "linear",
    lineStyle: options.lineStyle ?? "line"
});

/** A line with its own data source: one point per row, the month on X and the amount on Y. */
export function staticLine(name: string, rows: Reading[], options: LineOptions = {}): LinesType {
    const items = rows.map(row => obj(`${name}-${row.id}`));
    const rowOf = (item: ObjectItem): Reading => rows[items.indexOf(item)];
    const kind = options.x ?? "date";
    return {
        dataSet: "static",
        staticDataSource: options.loading ? list.loading() : list(items),
        staticName: dynamic.available(name),
        staticXAttribute: attribute<string | Date | Big>(
            items,
            rows.map(row => xValue(row, kind))
        ),
        staticYAttribute: attribute<string | Date | Big>(
            items,
            rows.map(row => new Big(row.amount))
        ),
        ...common(options),
        staticTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        staticLineColor: options.lineColor ? listExpression(() => options.lineColor!) : undefined,
        staticMarkerColor: options.markerColor ? listExpression(() => options.markerColor!) : undefined,
        staticOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

const regionColors: Record<Reading["region"], string> = { North: "#264ae5", South: "#ff8a00" };

/** One data source for all lines: the widget makes a line for each value of the group-by attribute (the region). */
export function dynamicLine(rows: Reading[], options: LineOptions = {}): LinesType {
    const items = rows.map(row => obj(`row-${row.id}`));
    const rowOf = (item: ObjectItem): Reading => rows[items.indexOf(item)];
    const kind = options.x ?? "date";
    return {
        dataSet: "dynamic",
        dynamicDataSource: list(items),
        groupByAttribute: attribute<string | boolean | Date | Big>(
            items,
            rows.map(row => row.region)
        ),
        dynamicName: listExpression(item => rowOf(item).region),
        dynamicXAttribute: attribute<string | Date | Big>(
            items,
            rows.map(row => xValue(row, kind))
        ),
        dynamicYAttribute: attribute<string | Date | Big>(
            items,
            rows.map(row => new Big(row.amount))
        ),
        ...common(options),
        dynamicTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        dynamicLineColor: options.colorByGroup ? listExpression(item => regionColors[rowOf(item).region]) : undefined,
        dynamicMarkerColor: options.colorByGroup ? listExpression(item => regionColors[rowOf(item).region]) : undefined,
        dynamicOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

/** The widget's props with the settings of a new Line chart in Studio Pro. */
export function chartProps(lines: LinesType[], patch: Partial<LineChartContainerProps> = {}): LineChartContainerProps {
    return {
        name: "lineChart1",
        class: "",
        lines,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: true,
        gridLines: "none",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "percentageOfWidth",
        height: 75,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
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

export const describe = (row: Reading): string => `${row.label}, ${row.region}: ${row.amount}`;

/** A page of the catalogue: a note and a chart. The lines are made once, so the chart does not redraw by itself. */
export function Demo({
    hint,
    lines,
    patch,
    children
}: {
    hint: string;
    lines: () => LinesType[];
    patch?: Partial<LineChartContainerProps>;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(lines);
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <LineChart {...chartProps(made, { heightUnit: "pixels", height: 320, ...patch })} />
            {children}
        </div>
    );
}
