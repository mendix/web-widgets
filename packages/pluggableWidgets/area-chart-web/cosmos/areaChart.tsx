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
import { AreaChart } from "../src/AreaChart";
import type {
    AggregationTypeEnum,
    AreaChartContainerProps,
    InterpolationEnum,
    LineStyleEnum,
    SeriesType
} from "../typings/AreaChartProps";

export interface Visit {
    id: string;
    month: string;
    date: Date;
    year: "2025" | "2026";
    channel: "Web" | "App";
    amount: number;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

function visits(year: Visit["year"], channel: Visit["channel"], amounts: number[]): Visit[] {
    return amounts.map((amount, index) => ({
        id: `${year}-${channel}-${months[index]}`,
        month: months[index],
        date: new Date(Date.UTC(Number(year), index, 1)),
        year,
        channel,
        amount
    }));
}

/** Visits to a shop per month, from the website and from the app, in two years: the same rows every page draws. */
export const allVisits: Visit[] = [
    ...visits("2025", "Web", [90, 100, 110, 130, 150, 170]),
    ...visits("2025", "App", [40, 50, 55, 60, 70, 90]),
    ...visits("2026", "Web", [120, 150, 140, 180, 210, 240]),
    ...visits("2026", "App", [60, 70, 90, 80, 110, 130])
];

export const visitsOf = (year: Visit["year"]): Visit[] => allVisits.filter(visit => visit.year === year);

/** A list attribute that answers per item, as a Mendix one does. */
function attribute<T extends string | Date | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

export interface SeriesOptions {
    /** Text shown when a point is hovered. */
    tooltip?: (row: Visit) => string;
    lineColor?: string;
    markerColor?: string;
    fillColor?: string;
    /** Runs when a point is clicked, with the row the point stands for. */
    onClick?: (row: Visit) => void;
    aggregation?: AggregationTypeEnum;
    interpolation?: InterpolationEnum;
    lineStyle?: LineStyleEnum;
    customSeriesOptions?: string;
    /** The attribute of the row the dynamic series are grouped by. */
    groupBy?: "year" | "channel";
    /** The list has not arrived yet, as while a Mendix app is still loading it. */
    loading?: boolean;
    /** The colors of a dynamic series come from the group it is for. */
    colorByGroup?: boolean;
    /** The X axis is the month name, or the date of the first day of the month. */
    xAs?: "text" | "date";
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

const xValues = (rows: Visit[], xAs: SeriesOptions["xAs"]): Array<string | Date> =>
    rows.map(row => (xAs === "date" ? row.date : row.month));

/** A series with its own data source: one point per month, from the visits of each row. */
export function staticSeries(name: string, rows: Visit[], options: SeriesOptions = {}): SeriesType {
    const items = rows.map(row => obj(`${name}-${row.id}`));
    const rowOf = (item: ObjectItem): Visit => rows[items.indexOf(item)];
    return {
        dataSet: "static",
        staticDataSource: options.loading ? list.loading() : list(items),
        staticName: dynamic.available(name),
        staticXAttribute: attribute(items, xValues(rows, options.xAs)),
        staticYAttribute: attribute(
            items,
            rows.map(row => new Big(row.amount))
        ),
        aggregationType: options.aggregation ?? "sum",
        staticTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        interpolation: options.interpolation ?? "linear",
        lineStyle: options.lineStyle ?? "line",
        staticLineColor: options.lineColor ? listExpression(() => options.lineColor!) : undefined,
        staticMarkerColor: options.markerColor ? listExpression(() => options.markerColor!) : undefined,
        staticFillColor: options.fillColor ? listExpression(() => options.fillColor!) : undefined,
        staticOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

const groupColors: Record<string, { line: string; fill: string }> = {
    "2025": { line: "#264ae5", fill: "rgba(38, 74, 229, 0.25)" },
    "2026": { line: "#ff8a00", fill: "rgba(255, 138, 0, 0.25)" },
    Web: { line: "#16aa16", fill: "rgba(22, 170, 22, 0.25)" },
    App: { line: "#8a3ffc", fill: "rgba(138, 63, 252, 0.25)" }
};

/** One data source for all points: the widget makes a series for each value of the group-by attribute. */
export function dynamicSeries(rows: Visit[], options: SeriesOptions = {}): SeriesType {
    const items = rows.map(row => obj(`row-${row.id}`));
    const rowOf = (item: ObjectItem): Visit => rows[items.indexOf(item)];
    const groupBy = options.groupBy ?? "year";
    const colorOf = (item: ObjectItem, part: "line" | "fill"): string => groupColors[rowOf(item)[groupBy]][part];
    return {
        dataSet: "dynamic",
        dynamicDataSource: list(items),
        groupByAttribute: attribute(
            items,
            rows.map(row => row[groupBy])
        ),
        dynamicName: listExpression(item => (groupBy === "year" ? `Visits ${rowOf(item).year}` : rowOf(item).channel)),
        dynamicXAttribute: attribute(items, xValues(rows, options.xAs)),
        dynamicYAttribute: attribute(
            items,
            rows.map(row => new Big(row.amount))
        ),
        aggregationType: options.aggregation ?? "sum",
        dynamicTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        interpolation: options.interpolation ?? "linear",
        lineStyle: options.lineStyle ?? "line",
        dynamicLineColor: options.colorByGroup ? listExpression(item => colorOf(item, "line")) : undefined,
        dynamicMarkerColor: options.colorByGroup ? listExpression(item => colorOf(item, "line")) : undefined,
        dynamicFillColor: options.colorByGroup ? listExpression(item => colorOf(item, "fill")) : undefined,
        dynamicOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

/** The widget's props with the settings of a new Area chart in Studio Pro. */
export function chartProps(
    series: SeriesType[],
    patch: Partial<AreaChartContainerProps> = {}
): AreaChartContainerProps {
    return {
        name: "areaChart1",
        class: "",
        series,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: true,
        gridLines: "horizontal",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 320,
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

export const describe = (row: Visit): string => `${row.month} ${row.year}, ${row.channel}: ${row.amount}`;

/** A page of the catalogue: a note and a chart. The series are made once, so the chart does not redraw by itself. */
export function Demo({
    hint,
    series,
    patch,
    children
}: {
    hint: string;
    series: () => SeriesType[];
    patch?: Partial<AreaChartContainerProps>;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(series);
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <AreaChart {...chartProps(made, patch)} />
            {children}
        </div>
    );
}
