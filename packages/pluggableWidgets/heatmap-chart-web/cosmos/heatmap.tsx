import { Big } from "big.js";
import type { ListActionValue, ListAttributeValue, ObjectItem } from "mendix";
import { ReactElement, ReactNode, useCallback, useState } from "react";
import {
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    obj
} from "@mendix/widget-plugin-test-utils";
import { HeatMap } from "../src/HeatMap";
import type { HeatMapContainerProps } from "../typings/HeatMapProps";

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
export const teams = ["Billing", "Design", "Mobile", "Platform"] as const;

export type Day = (typeof days)[number];
export type Team = (typeof teams)[number];

export interface Ticket {
    id: string;
    team: Team;
    day: Day;
    count: number;
}

/** Support tickets per team and weekday. */
const counts: Record<Team, number[]> = {
    Billing: [12, 18, 9, 22, 30],
    Design: [3, 7, 6, 12, 15],
    Mobile: [5, 10, 16, 28, 20],
    Platform: [8, 14, 25, 17, 11]
};

/**
 * The rows come in an order that is not the sorted one: Platform first, then Design, Billing and Mobile, and the days of
 * the first team start on Wednesday. The axes of the chart follow the order of the data, unless a sort attribute is set.
 */
const teamOrder: Team[] = ["Platform", "Design", "Billing", "Mobile"];
const firstTeamDays: Day[] = ["Wed", "Mon", "Fri", "Tue", "Thu"];

export const tickets: Ticket[] = teamOrder.flatMap((team, index) =>
    (index === 0 ? firstTeamDays : [...days]).map(day => ({
        id: `${team}-${day}`,
        team,
        day,
        count: counts[team][days.indexOf(day)]
    }))
);

/** The same rows without one of the cells: Mobile on Thursday. */
export const ticketsWithGap = tickets.filter(row => !(row.team === "Mobile" && row.day === "Thu"));

export const describe = (row: Ticket): string => `${row.team}, ${row.day}: ${row.count} tickets`;

/** A list attribute that answers per item, as a Mendix one does. */
function attribute<T extends string | Big>(items: ObjectItem[], values: T[]): ListAttributeValue<T> {
    const attr = new ListAttributeValueBuilder<T>().build();
    attr.get = item => new EditableValueBuilder<T>().withValue(values[items.indexOf(item)]).build();
    return attr;
}

export interface DataOptions {
    /** Text shown when a cell is hovered. */
    tooltip?: (row: Ticket) => string;
    /** Runs when a cell is clicked, with the row the cell stands for. */
    onClick?: (row: Ticket) => void;
    /** Sort the X axis by the number of the weekday, and the Y axis by the name of the team. */
    sorted?: boolean;
    sortOrder?: "asc" | "desc";
    /** The list has not arrived yet, as while a Mendix app is still loading it. */
    loading?: boolean;
}

/** The widget's props with the settings of a new Heatmap chart in Studio Pro, and a list of rows to draw. */
export function chartProps(
    rows: Ticket[],
    options: DataOptions = {},
    patch: Partial<HeatMapContainerProps> = {}
): HeatMapContainerProps {
    const items = rows.map(row => obj(`ticket-${row.id}`));
    const rowOf = (item: ObjectItem): Ticket => rows[items.indexOf(item)];
    const clickAction = options.onClick
        ? ({
              get: item => ({
                  canExecute: true,
                  isExecuting: false,
                  execute: () => options.onClick!(rowOf(item))
              })
          } as ListActionValue)
        : undefined;
    return {
        name: "heatMap1",
        class: "",
        seriesDataSource: options.loading ? list.loading() : list(items),
        seriesValueAttribute: attribute(
            items,
            rows.map(row => new Big(row.count))
        ),
        horizontalAxisAttribute: attribute(
            items,
            rows.map(row => row.day)
        ),
        verticalAxisAttribute: attribute(
            items,
            rows.map(row => row.team)
        ),
        horizontalSortAttribute: options.sorted
            ? attribute(
                  items,
                  rows.map(row => new Big(days.indexOf(row.day) + 1))
              )
            : undefined,
        verticalSortAttribute: options.sorted
            ? attribute(
                  items,
                  rows.map(row => row.team)
              )
            : undefined,
        horizontalSortOrder: options.sortOrder ?? "asc",
        verticalSortOrder: options.sortOrder ?? "asc",
        refreshInterval: 0,
        enableAdvancedOptions: false,
        showPlaygroundSlot: false,
        showScale: false,
        gridLines: "none",
        scaleColors: [],
        smoothColor: false,
        showValues: false,
        valuesColor: "",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "pixels",
        height: 360,
        onClickAction: clickAction,
        tooltipHoverText: options.tooltip ? listExpression(item => options.tooltip!(rowOf(item))) : undefined,
        enableThemeConfig: false,
        customLayout: "",
        customConfigurations: "",
        customSeriesOptions: "",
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

/** A page of the catalogue: a note and a chart. The props are made once, so the chart does not redraw by itself. */
export function Demo({
    hint,
    props,
    children
}: {
    hint: string;
    props: () => HeatMapContainerProps;
    children?: ReactNode;
}): ReactElement {
    const [made] = useState(props);
    return (
        <div className="proto-chart">
            <p className="proto-idea">{hint}</p>
            <HeatMap {...made} />
            {children}
        </div>
    );
}
