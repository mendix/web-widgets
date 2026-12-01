/**
 * This file was generated from Datagrid.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import {
    ActionValue,
    DynamicValue,
    EditableValue,
    ListActionValue,
    ListAttributeListValue,
    ListAttributeValue,
    ListExpressionValue,
    ListValue,
    ListWidgetValue,
    Option,
    SelectionMultiValue,
    SelectionSingleValue
} from "mendix";
import { ComponentType, CSSProperties, ReactNode } from "react";
import { Big } from "big.js";

export type ShowContentAsEnum = "attribute" | "dynamicText" | "customContent";

export type ExportTypeEnum = "default" | "number" | "date" | "boolean";

export type HidableEnum = "yes" | "hidden" | "no";

export type WidthEnum = "autoFill" | "autoFit" | "manual";

export type MinWidthEnum = "auto" | "minContent" | "manual";

export type AlignmentEnum = "left" | "center" | "right";

export interface ColumnsType {
    showContentAs: ShowContentAsEnum;
    attribute?:
        ListAttributeValue<string | Big | boolean | Date> | ListAttributeListValue<string | Big | boolean | Date>;
    content?: ListWidgetValue;
    dynamicText?: ListExpressionValue<string>;
    exportValue?: ListExpressionValue<string>;
    exportType: ExportTypeEnum;
    exportNumberFormat?: DynamicValue<string>;
    exportDateFormat?: DynamicValue<string>;
    header?: DynamicValue<string>;
    tooltip?: ListExpressionValue<string>;
    filter?: ReactNode;
    visible: DynamicValue<boolean>;
    sortable: boolean;
    resizable: boolean;
    draggable: boolean;
    hidable: HidableEnum;
    allowEventPropagation: boolean;
    width: WidthEnum;
    size: number;
    minWidth: MinWidthEnum;
    minWidthLimit: number;
    alignment: AlignmentEnum;
    columnClass?: ListExpressionValue<string>;
    wrapText: boolean;
}

export type OnClickTriggerEnum = "single" | "double";

export type ItemSelectionMethodEnum = "checkbox" | "rowClick";

export type ItemSelectionModeEnum = "toggle" | "clear";

export type SelectionCounterPositionEnum = "top" | "bottom" | "off";

export type LoadingTypeEnum = "spinner" | "skeleton";

export type PaginationEnum = "buttons" | "virtualScrolling" | "loadMore";

export type ShowPagingButtonsEnum = "always" | "auto";

export type PagingPositionEnum = "bottom" | "top" | "both";

export type ShowEmptyPlaceholderEnum = "none" | "custom";

export type ConfigurationStorageTypeEnum = "attribute" | "localStorage";

export interface ColumnsPreviewType {
    showContentAs: ShowContentAsEnum;
    attribute: string;
    content: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    dynamicText: string;
    exportValue: string;
    exportType: ExportTypeEnum;
    exportNumberFormat: string;
    exportDateFormat: string;
    header: string;
    tooltip: string;
    filter: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    visible: string;
    sortable: boolean;
    resizable: boolean;
    draggable: boolean;
    hidable: HidableEnum;
    allowEventPropagation: boolean;
    width: WidthEnum;
    size: number | null;
    minWidth: MinWidthEnum;
    minWidthLimit: number | null;
    alignment: AlignmentEnum;
    columnClass: string;
    wrapText: boolean;
}

export interface Translations {
    filterSectionTitle: [];
    exportDialogLabel: [];
    cancelExportLabel: [];
    selectRowLabel: [];
    selectAllRowsLabel: [];
    singleSelectionColumnLabel: [];
    selectingAllLabel: [];
    cancelSelectionLabel: [];
    paginationAriaLabel: [];
    firstPageAriaLabel: [];
    previousPageAriaLabel: [];
    nextPageAriaLabel: [];
    lastPageAriaLabel: [];
    pagingStatusRangeWithTotal: [params: [firstItem: string, lastItem: string, totalItems: string]];
    pagingStatusRange: [params: [firstItem: string, lastItem: string]];
    pagingStatusCountWithTotal: [params: [itemCount: string, totalItems: string]];
    pagingStatusAriaLabel: [params: [status: string]];
    columnSelectorLabel: [];
    sortColumnAriaLabel: [params: [columnCaption: string]];
}

export interface DatagridContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    texts: {
        translate: <K extends keyof Translations>(key: K, ...params: Translations[K]) => string;
    };
    datasource: ListValue;
    refreshInterval: number;
    columns: ColumnsType[];
    columnsFilterable: boolean;
    onClickTrigger: OnClickTriggerEnum;
    onClick?: ListActionValue;
    onSelectionChange?: ActionValue;
    onBeforeExport?: ActionValue<{
        gridName: Option<string>;
        columnTitles: Option<string>;
        chunkSize: Option<Big>;
        fileName: Option<string>;
        sheetName: Option<string>;
        startTime: Option<Date>;
    }>;
    onAfterExport?: ActionValue<{
        gridName: Option<string>;
        columnTitles: Option<string>;
        chunkSize: Option<Big>;
        fileName: Option<string>;
        sheetName: Option<string>;
        exportedItemCount: Option<Big>;
        status: Option<string>;
        startTime: Option<Date>;
        endTime: Option<Date>;
    }>;
    filtersPlaceholder?: ReactNode;
    itemSelection?: SelectionSingleValue | SelectionMultiValue;
    itemSelectionMethod: ItemSelectionMethodEnum;
    autoSelect: boolean;
    itemSelectionMode: ItemSelectionModeEnum;
    showSelectAllToggle: boolean;
    enableSelectAll: boolean;
    keepSelection: boolean;
    selectionCounterPosition: SelectionCounterPositionEnum;
    loadingType: LoadingTypeEnum;
    refreshIndicator: boolean;
    pageSize: number;
    pagination: PaginationEnum;
    useCustomPagination: boolean;
    customPagination?: ReactNode;
    showPagingButtons: ShowPagingButtonsEnum;
    showNumberOfRows: boolean;
    pagingPosition: PagingPositionEnum;
    loadMoreButtonCaption?: DynamicValue<string>;
    dynamicPageSize?: EditableValue<Big>;
    dynamicPage?: EditableValue<Big>;
    totalCountValue?: EditableValue<Big>;
    dynamicItemCount?: EditableValue<Big>;
    showEmptyPlaceholder: ShowEmptyPlaceholderEnum;
    emptyPlaceholder?: ReactNode;
    rowClass?: ListExpressionValue<string>;
    customRowKey?: ListExpressionValue<string>;
    columnsSortable: boolean;
    columnsResizable: boolean;
    columnsDraggable: boolean;
    columnsHidable: boolean;
    configurationStorageType: ConfigurationStorageTypeEnum;
    configurationAttribute?: EditableValue<string>;
    storeFiltersInPersonalization: boolean;
    selectedCountTemplateSingular?: DynamicValue<string>;
    selectedCountTemplatePlural?: DynamicValue<string>;
    selectAllText: DynamicValue<string>;
    selectAllTemplate: DynamicValue<string>;
    allSelectedText: DynamicValue<string>;
    clearSelectionButtonLabel?: DynamicValue<string>;
}

export interface DatagridPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    datasource: {} | { caption: string } | { type: string } | null;
    refreshInterval: number | null;
    columns: ColumnsPreviewType[];
    columnsFilterable: boolean;
    onClickTrigger: OnClickTriggerEnum;
    onClick: {} | null;
    onSelectionChange: {} | null;
    onBeforeExport: {} | null;
    onAfterExport: {} | null;
    filtersPlaceholder: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    itemSelection: "None" | "Single" | "Multi";
    itemSelectionMethod: ItemSelectionMethodEnum;
    autoSelect: boolean;
    itemSelectionMode: ItemSelectionModeEnum;
    showSelectAllToggle: boolean;
    enableSelectAll: boolean;
    keepSelection: boolean;
    selectionCounterPosition: SelectionCounterPositionEnum;
    loadingType: LoadingTypeEnum;
    refreshIndicator: boolean;
    pageSize: number | null;
    pagination: PaginationEnum;
    useCustomPagination: boolean;
    customPagination: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    showPagingButtons: ShowPagingButtonsEnum;
    showNumberOfRows: boolean;
    pagingPosition: PagingPositionEnum;
    loadMoreButtonCaption: string;
    dynamicPageSize: string;
    dynamicPage: string;
    totalCountValue: string;
    dynamicItemCount: string;
    showEmptyPlaceholder: ShowEmptyPlaceholderEnum;
    emptyPlaceholder: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    rowClass: string;
    customRowKey: string;
    columnsSortable: boolean;
    columnsResizable: boolean;
    columnsDraggable: boolean;
    columnsHidable: boolean;
    configurationStorageType: ConfigurationStorageTypeEnum;
    configurationAttribute: string;
    storeFiltersInPersonalization: boolean;
    onConfigurationChange: {} | null;
    selectedCountTemplateSingular: string;
    selectedCountTemplatePlural: string;
    selectAllText: string;
    selectAllTemplate: string;
    allSelectedText: string;
    clearSelectionButtonLabel: string;
}
