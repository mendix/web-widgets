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
import { BubbleChart } from "../src/BubbleChart";
import type { BubbleChartContainerProps, LinesType } from "../typings/BubbleChartProps";

export interface Company {
    id: string;
    name: string;
    region: "Europe" | "Asia";
    /** Revenue in millions: the X axis. */
    revenue: number;
    /** Profit margin in percent: the Y axis. */
    margin: number;
    /** Number of employees: the size of the bubble. */
    staff: number;
}

/** Ten companies in two regions: the same rows every page draws. */
export const companies: Company[] = [
    { id: "a", name: "Atlas", region: "Europe", revenue: 120, margin: 12, staff: 300 },
    { id: "b", name: "Borealis", region: "Europe", revenue: 80, margin: 18, staff: 150 },
    { id: "c", name: "Cirrus", region: "Europe", revenue: 200, margin: 9, staff: 520 },
    { id: "d", name: "Delta", region: "Europe", revenue: 150, margin: 15, staff: 260 },
    { id: "e", name: "Eos", region: "Europe", revenue: 60, margin: 22, staff: 90 },
    { id: "f", name: "Fuji", region: "Asia", revenue: 180, margin: 11, staff: 430 },
    { id: "g", name: "Gaia", region: "Asia", revenue: 100, margin: 20, staff: 180 },
    { id: "h", name: "Hanoi", region: "Asia", revenue: 140, margin: 14, staff: 310 },
    { id: "i", name: "Indus", region: "Asia", revenue: 70, margin: 17, staff: 120 },
    { id: "j", name: "Jade", region: "Asia", revenue: 210, margin: 8, staff: 600 }
];

export const companiesIn = (region: Company["region"]): Company[] =>
    companies.filter(company => company.region === region);

/** A list attribute that answers per item, as a Mendix one does. */
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

export interface LineOptions {
    /** Text shown when a bubble is hovered. */
    tooltip?: (row: Company) => string;
    /** One color for all bubbles of the line, or a color for each bubble. */
    color?: string | ((row: Company) => string);
    /** Runs when a bubble is clicked, with the row the bubble stands for. */
    onClick?: (row: Company) => void;
    /** "Auto scale": the widget picks the size of the bubbles from the size of the chart. */
    autosize?: boolean;
    /** The scale factor in percent: the biggest bubble's share of the chart, or the multiplier when not auto scaled. */
    sizeref?: number;
    customSeriesOptions?: string;
    /** The list has not arrived yet, as while a Mendix app is still loading it. */
    loading?: boolean;
}

function clickAction(
    rows: Company[],
    items: ObjectItem[],
    onClick?: (row: Company) => void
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

/** A line with its own data source: one bubble per company. */
export function staticLine(name: string, rows: Company[], options: LineOptions = {}): LinesType {
    const items = rows.map(row => obj(`${name}-${row.id}`));
    const rowOf = (item: ObjectItem): Company => rows[items.indexOf(item)];
    const colorOf = options.color;
    return {
        dataSet: "static",
        staticDataSource: options.loading ? list.loading() : list(items),
        staticName: dynamic.available(name),
        staticXAttribute: attribute(
            items,
            rows.map(row => new Big(row.revenue))
        ),
        staticYAttribute: attribute(
            items,
            rows.map(row => new Big(row.margin))
        ),
        staticSizeAttribute: attribute(
            items,
            rows.map(row => new Big(row.staff))
        ),
        aggregationType: "none",
        autosize: options.autosize ?? true,
        sizeref: options.sizeref ?? 10,
        staticTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        staticMarkerColor: colorOf
            ? listExpression(item => (typeof colorOf === "string" ? colorOf : colorOf(rowOf(item))))
            : undefined,
        staticOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

export const regionColors: Record<Company["region"], string> = { Europe: "#264ae5", Asia: "#ff8a00" };

/** One data source for all bubbles: the widget makes a line for each value of the group-by attribute. */
export function dynamicLine(rows: Company[], options: LineOptions = {}): LinesType {
    const items = rows.map(row => obj(`row-${row.id}`));
    const rowOf = (item: ObjectItem): Company => rows[items.indexOf(item)];
    const colorOf = options.color;
    return {
        dataSet: "dynamic",
        dynamicDataSource: list(items),
        groupByAttribute: attribute(
            items,
            rows.map(row => row.region)
        ),
        dynamicName: listExpression(item => rowOf(item).region),
        dynamicXAttribute: attribute(
            items,
            rows.map(row => new Big(row.revenue))
        ),
        dynamicYAttribute: attribute(
            items,
            rows.map(row => new Big(row.margin))
        ),
        dynamicSizeAttribute: attribute(
            items,
            rows.map(row => new Big(row.staff))
        ),
        aggregationType: "none",
        autosize: options.autosize ?? true,
        sizeref: options.sizeref ?? 10,
        dynamicTooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        dynamicMarkerColor: colorOf
            ? listExpression(item => (typeof colorOf === "string" ? colorOf : colorOf(rowOf(item))))
            : undefined,
        dynamicOnClickAction: clickAction(rows, items, options.onClick),
        customSeriesOptions: options.customSeriesOptions ?? ""
    };
}

/** The widget's props with the settings of a new Bubble chart in Studio Pro (the size is fixed so pages look alike). */
export function chartProps(
    lines: LinesType[],
    patch: Partial<BubbleChartContainerProps> = {}
): BubbleChartContainerProps {
    return {
        name: "bubbleChart1",
        class: "",
        lines,
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showLegend: true,
        gridLines: "none",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 360,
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

export const describe = (row: Company): string =>
    `${row.name} (${row.region}): revenue ${row.revenue}, margin ${row.margin}%, ${row.staff} employees`;

/** A page of the catalogue: a note and a chart. The lines are made once, so the chart does not redraw by itself. */
export function Demo({
    hint,
    lines,
    patch,
    children
}: {
    hint: string;
    lines: () => LinesType[];
    patch?: Partial<BubbleChartContainerProps>;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(lines);
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <BubbleChart {...chartProps(made, patch)} />
            {children}
        </div>
    );
}
