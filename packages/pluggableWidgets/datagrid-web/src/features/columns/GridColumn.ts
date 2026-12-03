import { ListValue, ObjectItem } from "mendix";
import { ReactNode } from "react";
import { AlignmentEnum, ShowContentAsEnum } from "../../../typings/DatagridProps";

export type ColumnId = string & { __columnIdTag: never };

export type SortInstruction = ListValue["sortOrder"] extends Array<infer T> ? T : never;

export type SortDirection = SortInstruction[1];

export type SortRule = [columnId: ColumnId, dir: SortDirection];

/**
 * A generic column type for data grid.
 */
export interface GridColumn {
    alignment: AlignmentEnum;
    canDrag: boolean;

    columnClass(item: ObjectItem): string | undefined;
    columnId: ColumnId;
    columnIndex: number;
    header: string;
    initiallyHidden: boolean;
    isAvailable: boolean;
    wrapText: boolean;

    showContentAs: ShowContentAsEnum;
    allowEventPropagation: boolean;
    displayValue(item: ObjectItem): string | undefined;
    tooltip(item: ObjectItem): string | undefined;
    content(item: ObjectItem): ReactNode;

    canHide: boolean;
    isHidden: boolean;
    toggleHidden(): void;

    canSort: boolean;
    sortDir: SortDirection | undefined;
    toggleSort(): void;

    canResize: boolean;
    size: number | undefined;
    setSize(size: number): void;
    getCssWidth(): string;
    setHeaderElementRef(ref: HTMLDivElement | null): void;
}
