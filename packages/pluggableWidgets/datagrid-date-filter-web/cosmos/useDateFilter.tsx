import type { AttributeMetaData, EditableValue } from "mendix";
import { ReactElement, ReactNode, RefObject, useEffect, useMemo, useRef, useState } from "react";
import { useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import {
    dynamic,
    EditableValueBuilder,
    ListAttributeValueBuilder,
    listExpression,
    listWidget
} from "@mendix/widget-plugin-test-utils";
import { employees } from "../../datagrid-web/cosmos/employees";
import { employeeColumns, EmployeeColumns, useDatagrid } from "../../datagrid-web/cosmos/useDatagrid";
import Datagrid from "../../datagrid-web/src/Datagrid";
import type { ColumnsType } from "../../datagrid-web/typings/DatagridProps";
import { Gallery } from "../../gallery-web/src/Gallery";
import { mockContainerProps } from "../../gallery-web/src/utils/mock-container-props";
import type { GalleryContainerProps } from "../../gallery-web/typings/GalleryProps";
import DatagridDateFilter from "../src/DatagridDateFilter";
import type { DatagridDateFilterContainerProps } from "../typings/DatagridDateFilterProps";

/** The props a Mendix app gives the filter, with the defaults of DatagridDateFilter.xml. */
export function filterProps(
    overrides: Partial<DatagridDateFilterContainerProps> = {}
): DatagridDateFilterContainerProps {
    return {
        name: "joinedFilter",
        class: "",
        tabIndex: 0,
        attrChoice: "auto",
        attributes: [],
        defaultFilter: "equal",
        adjustable: true,
        ...overrides
    };
}

/** A date as a Mendix expression returns it. */
export const day = (year: number, month: number, date: number): ReturnType<typeof dynamic.available<Date>> =>
    dynamic.available(new Date(year, month - 1, date));

/**
 * Opens the filter's calendar as a person would: it presses the real calendar button once the widget is ready. The
 * calendar closes on a click outside it, and this never opens it again once a person has closed it.
 */
export function useOpenCalendar(ref: RefObject<HTMLElement | null>, open: boolean): void {
    useEffect(() => {
        if (!open) {
            return;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const button = ref.current?.querySelector<HTMLButtonElement>("button.btn-calendar");
            if (button?.getAttribute("aria-expanded") === "true") {
                clearInterval(timer);
            } else if (button) {
                // The widget opens the calendar on mouse down, so a click would race with the outside click.
                button.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
            }
            if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [ref, open]);
}

/**
 * Opens the menu of the filter's comparison, the "Equal" button, the same way. The menu closes on a click outside it.
 */
export function useOpenComparison(ref: RefObject<HTMLElement | null>, open: boolean): void {
    useEffect(() => {
        if (!open) {
            return;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const button = ref.current?.querySelector<HTMLElement>(".filter-selector-button");
            if (button?.getAttribute("aria-expanded") === "true") {
                clearInterval(timer);
            } else {
                button?.click();
            }
            if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [ref, open]);
}

type RowOf = Parameters<typeof employeeColumns>[0];

/**
 * The filter in the Joined column of a real Data grid 2, where a Mendix developer puts it. The grid hands the filter
 * the column's date attribute, and shows how many rows are left.
 */
export function DateGrid({
    filter,
    element,
    open = "calendar",
    pageSize = 8
}: {
    /** The props of the filter. */
    filter?: DatagridDateFilterContainerProps;
    /** A filter that updates its own props, as a widget in a Mendix app does. A grid builds its columns once. */
    element?: ReactNode;
    open?: "calendar" | "comparison" | "none";
    pageSize?: number;
}): ReactElement {
    const ref = useRef<HTMLDivElement>(null);
    useOpenCalendar(ref, open === "calendar");
    useOpenComparison(ref, open === "comparison");
    const columns = useMemo(
        () =>
            (rowOf: RowOf): ColumnsType[] => {
                const { name, joined, department, salary }: EmployeeColumns = employeeColumns(rowOf, {
                    joined: element ?? <DatagridDateFilter {...filter!} />
                });
                return [name, joined, department, salary];
            },
        [filter, element]
    );
    const props = useDatagrid(employees, columns, { columnsFilterable: true, pageSize });
    return (
        <div ref={ref}>
            <Datagrid {...props} />
        </div>
    );
}

/** What the filter writes to a saved attribute, as the Mendix client delivers it: a new object for each change. */
export function useSavedDate(): [EditableValue<Date>, Date | undefined] {
    const [saved, setSaved] = useState<Date | undefined>();
    const attribute = useMemo(() => {
        const value = new EditableValueBuilder<Date>().withValue(saved).build();
        return Object.assign(value, { setValue: (next?: Date) => setSaved(next) });
    }, [saved]);
    return [attribute, saved];
}

const shortDate = new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric" });

export const formatDate = (date: Date | undefined): string => (date ? shortDate.format(date) : "(empty)");

/** What a screen reader gets from the filter, read from the page after the filter has rendered. */
export function useAnnouncements(ref: RefObject<HTMLElement | null>, deps: unknown): string[] {
    const [lines, setLines] = useState<string[]>([]);
    useEffect(() => {
        const timer = setTimeout(() => {
            const root = ref.current;
            const label = root?.querySelector(".filter-container [id$='-label']")?.textContent;
            setLines([
                `Comparison list: ${root?.querySelector(".filter-selectors")?.getAttribute("aria-label") ?? "(none)"}`,
                `Calendar button: ${root?.querySelector("button.btn-calendar")?.getAttribute("aria-label") ?? "(none)"}`,
                `Date input: ${label ?? "(none)"}`
            ]);
        }, 600);
        return () => clearTimeout(timer);
    }, [ref, deps]);
    return lines;
}

/** A line of text a page shows under the widget, to read what the widget did. */
export function Log({ title, children }: { title: string; children: ReactNode }): ReactElement {
    return (
        <div className="proto-date-log" role="status">
            <strong>{title}</strong>
            {children}
        </div>
    );
}

interface Release {
    id: string;
    name: string;
    released: Date;
    color: string;
}

const colors = ["#d7e3fc", "#ffe5d9", "#fff1c1", "#d8f3dc", "#e9d8fd"];

// Deterministic, so reviews always see the same releases.
export const releases: Release[] = Array.from({ length: 16 }, (_, i) => ({
    id: `release-${i + 1}`,
    name: `Release ${2.0 + i / 10}`,
    released: new Date(2020 + Math.floor(i / 4), (i * 3) % 12, 4 + ((i * 7) % 20)),
    color: colors[i % colors.length]
}));

/** A Gallery over dated items, with the filter next to it in the Gallery's Filters placeholder. */
export function ReleasesGallery({ filter }: { filter: DatagridDateFilterContainerProps }): ReactElement {
    const attribute = useMemo(
        () =>
            new ListAttributeValueBuilder<Date>()
                .withId("released")
                .withType("DateTime")
                .withFormatter(
                    value => (value ? shortDate.format(value) : ""),
                    text => ({ valid: true, value: text ? new Date(text) : undefined })
                )
                .withFilterable(true)
                .build() as AttributeMetaData<Date>,
        []
    );
    const { datasource, rowOf } = useInMemoryDatasource(releases, {
        key: (release: Release) => release.id,
        fields: { released: (release: Release) => release.released, name: (release: Release) => release.name }
    });
    const content = useMemo(
        () =>
            listWidget(item => {
                const release = rowOf(item) as Release;
                return (
                    <article className="proto-date-card" style={{ background: release.color }}>
                        <strong>{release.name}</strong>
                        <span>{shortDate.format(release.released)}</span>
                    </article>
                );
            }),
        [rowOf]
    );
    const props: GalleryContainerProps = {
        ...mockContainerProps(),
        datasource,
        content,
        ariaLabelItem: listExpression(item => (rowOf(item) as Release).name),
        desktopItems: 4,
        tabletItems: 3,
        phoneItems: 1,
        pageSize: 12,
        showTotalCount: true,
        showPagingButtons: "auto",
        showEmptyPlaceholder: "custom",
        emptyPlaceholder: <p>No releases match.</p>
    };
    const linked = useMemo(
        () => <DatagridDateFilter {...filter} attrChoice="linked" attributes={[{ attribute }]} />,
        [filter, attribute]
    );
    const ref = useRef<HTMLDivElement>(null);
    useOpenCalendar(ref, true);
    return (
        <div ref={ref}>
            <Gallery {...props} filtersPlaceholder={linked} />
        </div>
    );
}
