/**
 * This file was generated from Gallery.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import {
    ActionValue,
    DynamicValue,
    EditableValue,
    ListActionValue,
    ListExpressionValue,
    ListValue,
    ListWidgetValue,
    SelectionMultiValue,
    SelectionSingleValue
} from "mendix";
import { ComponentType, CSSProperties, ReactNode } from "react";
import { Big } from "big.js";

export type OnClickTriggerEnum = "single" | "double";

export type ItemSelectionModeEnum = "toggle" | "clear";

export type SelectionCountPositionEnum = "top" | "bottom" | "off";

export type LoadingTypeEnum = "spinner" | "skeleton";

export type PaginationEnum = "buttons" | "virtualScrolling" | "loadMore";

export type ShowPagingButtonsEnum = "always" | "auto";

export type PagingPositionEnum = "bottom" | "top" | "both";

export type ShowEmptyPlaceholderEnum = "none" | "custom";

export type StateStorageTypeEnum = "attribute" | "localStorage";

export interface Translations {
    filterSectionTitle: [];
    emptyMessageTitle: [];
    ariaLabelListBox: [];
    paginationAriaLabel: [];
    firstPageAriaLabel: [];
    previousPageAriaLabel: [];
    nextPageAriaLabel: [];
    lastPageAriaLabel: [];
    pagingStatusRangeWithTotal: [params: [firstItem: string, lastItem: string, totalItems: string]];
    pagingStatusRange: [params: [firstItem: string, lastItem: string]];
    pagingStatusCountWithTotal: [params: [itemCount: string, totalItems: string]];
    pagingStatusAriaLabel: [params: [status: string]];
}

export interface GalleryContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    texts: {
        translate: <K extends keyof Translations>(key: K, ...params: Translations[K]) => string;
    };
    filtersPlaceholder?: ReactNode;
    content?: ListWidgetValue;
    datasource: ListValue;
    refreshInterval: number;
    desktopItems: number;
    tabletItems: number;
    phoneItems: number;
    onClickTrigger: OnClickTriggerEnum;
    onClick?: ListActionValue;
    onSelectionChange?: ActionValue;
    itemSelection?: SelectionSingleValue | SelectionMultiValue;
    autoSelect: boolean;
    itemSelectionMode: ItemSelectionModeEnum;
    keepSelection: boolean;
    selectionCountPosition: SelectionCountPositionEnum;
    loadingType: LoadingTypeEnum;
    refreshIndicator: boolean;
    pageSize: number;
    pagination: PaginationEnum;
    useCustomPagination: boolean;
    customPagination?: ReactNode;
    showPagingButtons: ShowPagingButtonsEnum;
    showTotalCount: boolean;
    pagingPosition: PagingPositionEnum;
    loadMoreButtonCaption?: DynamicValue<string>;
    dynamicPageSize?: EditableValue<Big>;
    dynamicPage?: EditableValue<Big>;
    totalCountValue?: EditableValue<Big>;
    dynamicItemCount?: EditableValue<Big>;
    showEmptyPlaceholder: ShowEmptyPlaceholderEnum;
    emptyPlaceholder?: ReactNode;
    itemClass?: ListExpressionValue<string>;
    customItemKey?: ListExpressionValue<string>;
    stateStorageType: StateStorageTypeEnum;
    stateStorageAttr?: EditableValue<string>;
    storeFilters: boolean;
    storeSort: boolean;
    ariaLabelItem?: ListExpressionValue<string>;
    selectedCountTemplateSingular?: DynamicValue<string>;
    selectedCountTemplatePlural?: DynamicValue<string>;
    clearSelectionButtonLabel?: DynamicValue<string>;
}

export interface GalleryPreviewProps {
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
    filtersPlaceholder: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    content: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    datasource: {} | { caption: string } | { type: string } | null;
    refreshInterval: number | null;
    desktopItems: number | null;
    tabletItems: number | null;
    phoneItems: number | null;
    onClickTrigger: OnClickTriggerEnum;
    onClick: {} | null;
    onSelectionChange: {} | null;
    itemSelection: "None" | "Single" | "Multi";
    autoSelect: boolean;
    itemSelectionMode: ItemSelectionModeEnum;
    keepSelection: boolean;
    selectionCountPosition: SelectionCountPositionEnum;
    loadingType: LoadingTypeEnum;
    refreshIndicator: boolean;
    pageSize: number | null;
    pagination: PaginationEnum;
    useCustomPagination: boolean;
    customPagination: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    showPagingButtons: ShowPagingButtonsEnum;
    showTotalCount: boolean;
    pagingPosition: PagingPositionEnum;
    loadMoreButtonCaption: string;
    dynamicPageSize: string;
    dynamicPage: string;
    totalCountValue: string;
    dynamicItemCount: string;
    showEmptyPlaceholder: ShowEmptyPlaceholderEnum;
    emptyPlaceholder: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    itemClass: string;
    customItemKey: string;
    stateStorageType: StateStorageTypeEnum;
    stateStorageAttr: string;
    onConfigurationChange: {} | null;
    storeFilters: boolean;
    storeSort: boolean;
    ariaLabelItem: string;
    selectedCountTemplateSingular: string;
    selectedCountTemplatePlural: string;
    clearSelectionButtonLabel: string;
}
