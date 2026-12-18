import { Big } from "big.js";
import type { ListActionValue, ListAttributeValue, ObjectItem, SelectionSingleValue } from "mendix";
import { ReactElement, ReactNode, useCallback, useState } from "react";
import {
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    obj
} from "@mendix/widget-plugin-test-utils";
import { PieChart } from "../src/PieChart";
import type { PieChartContainerProps } from "../typings/PieChartProps";

export interface Slice {
    id: string;
    name: string;
    value: number;
    /** Where the slice comes in a sorted list. */
    order: number;
    color: string;
    note: string;
}

/** Sales of one year by product: the same rows every page draws. */
export const slices: Slice[] = [
    { id: "chairs", name: "Chairs", value: 80, order: 3, color: "#264ae5", note: "Chairs: the best seller" },
    { id: "tables", name: "Tables", value: 60, order: 4, color: "#ff8a00", note: "Tables: 60 sold" },
    { id: "lamps", name: "Lamps", value: 50, order: 2, color: "#16aa16", note: "Lamps: 50 sold" },
    { id: "sofas", name: "Sofas", value: 50, order: 5, color: "#8a3ffc", note: "Sofas: 50 sold" },
    { id: "rugs", name: "Rugs", value: 20, order: 1, color: "#e5484d", note: "Rugs: only 20 sold" }
];

export const total = (rows: Slice[]): number => rows.reduce((sum, row) => sum + row.value, 0);

/** A list attribute that answers per item, as a Mendix one does. */
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

export interface PieOptions {
    /** Text shown when a slice is hovered. */
    tooltip?: (row: Slice) => string;
    /** Take the color of each slice from the row. */
    colors?: boolean;
    /** Runs when a slice is clicked, with the row the slice stands for. */
    onClick?: (row: Slice) => void;
    /** Sort the slices by the order of the row, or by its name. */
    sort?: "order" | "name" | "value";
    /** The list has not arrived yet, as while a Mendix app is still loading it. */
    loading?: boolean;
}

export interface Made {
    items: ObjectItem[];
    props: PieChartContainerProps;
}

/** The widget's props with the settings of a new Pie chart in Studio Pro, and a data source made from the rows. */
export function makePie(rows: Slice[], options: PieOptions = {}, patch: Partial<PieChartContainerProps> = {}): Made {
    const items = rows.map(row => obj(`slice-${row.id}`));
    const rowOf = (item: ObjectItem): Slice => rows[items.indexOf(item)];
    const action = options.onClick
        ? ({
              get: item => ({
                  canExecute: true,
                  isExecuting: false,
                  execute: () => options.onClick!(rowOf(item))
              })
          } as ListActionValue)
        : undefined;
    const sortBy = options.sort;
    return {
        items,
        props: {
            name: "pieChart1",
            class: "",
            seriesDataSource: options.loading ? list.loading() : list(items),
            seriesName: listExpression(item => rowOf(item).name),
            seriesValueAttribute: attribute(
                items,
                rows.map(row => new Big(row.value))
            ),
            seriesSortAttribute:
                sortBy === "name"
                    ? attribute(
                          items,
                          rows.map(row => row.name)
                      )
                    : sortBy
                      ? attribute(
                            items,
                            rows.map(row => new Big(sortBy === "order" ? row.order : row.value))
                        )
                      : undefined,
            seriesSortOrder: "asc",
            seriesColorAttribute: options.colors ? listExpression(item => rowOf(item).color) : undefined,
            seriesItemSelection: undefined,
            refreshInterval: 0,
            enableAdvancedOptions: false,
            showPlaygroundSlot: false,
            showLegend: true,
            holeRadius: 0,
            tooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
            widthUnit: "percentage",
            width: 100,
            heightUnit: "percentageOfWidth",
            height: 75,
            onClickAction: action,
            enableThemeConfig: false,
            customLayout: "",
            customConfigurations: "",
            customSeriesOptions: "",
            ...patch
        }
    };
}

/** A single selection that holds on to what was chosen, as the Mendix client does for a selection a widget sets. */
export function useSingleSelection(): [SelectionSingleValue, ObjectItem | undefined] {
    const [selected, setSelected] = useState<ObjectItem | undefined>();
    const set = useCallback((item: ObjectItem | undefined) => setSelected(item), []);
    const value = { type: "Single", selection: selected, setSelection: set, setKeepSelection: () => {} };
    return [value as unknown as SelectionSingleValue, selected];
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

export const describe = (row: Slice): string => `${row.name}: ${row.value}`;

/** A page of the catalogue: a note and a chart. The data is made once, so the chart does not redraw by itself. */
export function Demo({
    hint,
    rows = slices,
    options,
    patch,
    children
}: {
    hint: string;
    rows?: Slice[];
    options?: PieOptions;
    patch?: Partial<PieChartContainerProps>;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(() => makePie(rows, options, patch));
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <PieChart {...made.props} />
            {children}
        </div>
    );
}
