import type { PaginationKind } from "@mendix/widget-plugin-grid/pagination/main";
import type { SelectionType } from "@mendix/widget-plugin-grid/selection";
import type { DatasourceHarnessContainerProps } from "../../typings/DatasourceHarnessProps";

/** Mirrors datagrid-web's `paginationConfig` (features/pagination/pagination.config.ts), without custom pagination. */
export interface PaginationConfig {
    pagination: DatasourceHarnessContainerProps["pagination"];
    paginationKind: PaginationKind;
    showPagingButtons: DatasourceHarnessContainerProps["showPagingButtons"];
    showNumberOfRows: boolean;
    constPageSize: number;
    initPageSize: number;
    isLimitBased: boolean;
    dynamicPageSizeEnabled: boolean;
    dynamicPageEnabled: boolean;
    requestTotalCount: boolean;
}

export function paginationConfig(props: DatasourceHarnessContainerProps): PaginationConfig {
    return Object.freeze({
        pagination: props.pagination,
        paginationKind: `${props.pagination}.${props.showPagingButtons}` as const,
        showPagingButtons: props.showPagingButtons,
        showNumberOfRows: props.showNumberOfRows,
        constPageSize: props.pageSize,
        initPageSize: props.dynamicPageSize !== undefined ? 0 : props.pageSize,
        isLimitBased: props.pagination === "virtualScrolling" || props.pagination === "loadMore",
        dynamicPageSizeEnabled: props.dynamicPageSize !== undefined,
        dynamicPageEnabled: props.dynamicPage !== undefined,
        requestTotalCount:
            props.pagination === "buttons" || props.showNumberOfRows || props.totalCountValue !== undefined
    });
}

/** The parts of datagrid-web's `DatagridConfig` that the models read. */
export interface HarnessConfig {
    refreshIntervalMs: number;
    selectionType: SelectionType;
    keepSelection: boolean;
    autoSelect: boolean;
    enableSelectAll: boolean;
}

export function harnessConfig(props: DatasourceHarnessContainerProps): HarnessConfig {
    return Object.freeze({
        refreshIntervalMs: props.refreshInterval * 1000,
        selectionType: props.itemSelection ? props.itemSelection.type : "None",
        keepSelection: props.keepSelection,
        autoSelect: props.autoSelect,
        enableSelectAll: props.enableSelectAll
    });
}
