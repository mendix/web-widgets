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
import { BarChart } from "../src/BarChart";
import type { BarChartContainerProps, SeriesType } from "../typings/BarChartProps";

export interface Sale {
    id: string;
    product: string;
    year: "2025" | "2026";
    region: "North" | "South";
    amount: number;
}

/** Four products sold in two regions in two years: the same rows every page draws. */
export const sales: Sale[] = [
    { id: "a", product: "Chairs", year: "2025", region: "North", amount: 40 },
    { id: "b", product: "Lamps", year: "2025", region: "North", amount: 25 },
    { id: "c", product: "Sofas", year: "2025", region: "North", amount: 30 },
    { id: "d", product: "Tables", year: "2025", region: "North", amount: 20 },
    { id: "e", product: "Chairs", year: "2025", region: "South", amount: 20 },
    { id: "f", product: "Lamps", year: "2025", region: "South", amount: 15 },
    { id: "g", product: "Sofas", year: "2025", region: "South", amount: 10 },
    { id: "h", product: "Tables", year: "2025", region: "South", amount: 30 },
    { id: "i", product: "Chairs", year: "2026", region: "North", amount: 50 },
    { id: "j", product: "Lamps", year: "2026", region: "North", amount: 30 },
    { id: "k", product: "Sofas", year: "2026", region: "North", amount: 35 },
    { id: "l", product: "Tables", year: "2026", region: "North", amount: 25 },
    { id: "m", product: "Chairs", year: "2026", region: "South", amount: 30 },
    { id: "n", product: "Lamps", year: "2026", region: "South", amount: 20 },
    { id: "o", product: "Sofas", year: "2026", region: "South", amount: 15 },
    { id: "p", product: "Tables", year: "2026", region: "South", amount: 35 }
];

export const salesOf = (year: Sale["year"]): Sale[] => sales.filter(sale => sale.year === year);

/** A list attribute that answers per item, as a Mendix one does. */
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

export interface SeriesOptions {
    /** Text shown when a bar is hovered. */
    tooltip?: (row: Sale) => string;
    color?: string;
    /** Runs when a bar is clicked, with the row the bar stands for. */
    onClick?: (row: Sale) => void;
    aggregation?: SeriesType["aggregationType"];
    customSeriesOptions?: string;
    /** The attribute of the row the bars of the dynamic series are grouped by. */
    groupBy?: "year" | "region";
    /** The list has not arrived yet, as while a Mendix app is still loading it. */
    loading?: boolean;
    /** The color of the bars of a dynamic series comes from the group they are in. */
    colorByGroup?: boolean;
}

function clickAction(rows: Sale[], items: ObjectItem[], onClick?: (row: Sale) => void): ListActionValue | undefined {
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

/** A series with its own data source: one bar per product, from the amount of each row. */
export function staticSeries(name: string, rows: Sale[], options: SeriesOptions = {}): SeriesType {
    const items = rows.map(row => obj(`${name}-${row.id}`));
    const rowOf = (item: ObjectItem): Sale => rows[items.indexOf(item)];
    return {
        dataSet: "static",
        staticDataSource: options.loading ? list.loading() : list(items),
        staticName: dynamic.available(name),
        staticXAttribute: attribute(
            items,
            rows.map(row => new Big(row.amount))
        ),
        staticYAttribute: attribute(
            items,
            rows.map(row => row.product)
        ),
        aggregationType: options.aggregation ?? "sum",
        staticTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        staticBarColor: options.color ? listExpression(() => options.color!) : undefined,
        staticOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

const groupColors: Record<string, string> = {
    "2025": "#264ae5",
    "2026": "#ff8a00",
    North: "#16aa16",
    South: "#8a3ffc"
};

/** One data source for all bars: the widget makes a series for each value of the group-by attribute. */
export function dynamicSeries(rows: Sale[], options: SeriesOptions = {}): SeriesType {
    const items = rows.map(row => obj(`row-${row.id}`));
    const rowOf = (item: ObjectItem): Sale => rows[items.indexOf(item)];
    const groupBy = options.groupBy ?? "year";
    return {
        dataSet: "dynamic",
        dynamicDataSource: list(items),
        groupByAttribute: attribute(
            items,
            rows.map(row => row[groupBy])
        ),
        dynamicName: listExpression(item => (groupBy === "year" ? `Sales ${rowOf(item).year}` : rowOf(item).region)),
        dynamicXAttribute: attribute(
            items,
            rows.map(row => new Big(row.amount))
        ),
        dynamicYAttribute: attribute(
            items,
            rows.map(row => row.product)
        ),
        aggregationType: options.aggregation ?? "sum",
        dynamicTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        dynamicBarColor: options.colorByGroup ? listExpression(item => groupColors[rowOf(item)[groupBy]]) : undefined,
        dynamicOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

/** The widget's props with the settings of a new Bar chart in Studio Pro. */
export function chartProps(series: SeriesType[], patch: Partial<BarChartContainerProps> = {}): BarChartContainerProps {
    return {
        name: "barChart1",
        class: "",
        series,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        barmode: "group",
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

export const describe = (row: Sale): string => `${row.product}, ${row.year}, ${row.region}: ${row.amount}`;

/** A page of the catalogue: a note and a chart. The series are made once, so the chart does not redraw by itself. */
export function Demo({
    hint,
    series,
    patch,
    children
}: {
    hint: string;
    series: () => SeriesType[];
    patch?: Partial<BarChartContainerProps>;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(series);
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <BarChart {...chartProps(made, patch)} />
            {children}
        </div>
    );
}
