/**
 * This file was generated from DatasourceHarness.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import {
    ActionValue,
    DynamicValue,
    EditableValue,
    ListActionValue,
    ListAttributeValue,
    ListValue,
    SelectionMultiValue,
    SelectionSingleValue
} from "mendix";
import { ComponentType, CSSProperties, ReactNode } from "react";
import { Big } from "big.js";

export type OnClickTriggerEnum = "single" | "double";

export type SelectionCounterPositionEnum = "top" | "bottom" | "off";

export type PaginationEnum = "buttons" | "virtualScrolling" | "loadMore";

export type ShowPagingButtonsEnum = "always" | "auto";

export interface DatasourceHarnessContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    harnessName: string;
    showValues: boolean;
    datasource: ListValue;
    refreshInterval: number;
    itemName?: ListAttributeValue<string>;
    itemAmount?: ListAttributeValue<Big>;
    emptyPlaceholder?: ReactNode;
    onClickTrigger: OnClickTriggerEnum;
    onClick?: ListActionValue;
    onSelectionChange?: ActionValue;
    itemSelection?: SelectionSingleValue | SelectionMultiValue;
    autoSelect: boolean;
    keepSelection: boolean;
    enableSelectAll: boolean;
    selectionCounterPosition: SelectionCounterPositionEnum;
    selectedCountTemplateSingular?: DynamicValue<string>;
    selectedCountTemplatePlural?: DynamicValue<string>;
    selectAllText: DynamicValue<string>;
    selectAllTemplate: DynamicValue<string>;
    allSelectedText: DynamicValue<string>;
    clearSelectionButtonLabel?: DynamicValue<string>;
    pageSize: number;
    pagination: PaginationEnum;
    showPagingButtons: ShowPagingButtonsEnum;
    showNumberOfRows: boolean;
    dynamicPageSize?: EditableValue<Big>;
    dynamicPage?: EditableValue<Big>;
    totalCountValue?: EditableValue<Big>;
    dynamicItemCount?: EditableValue<Big>;
}

export interface DatasourceHarnessPreviewProps {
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
    harnessName: string;
    showValues: boolean;
    datasource: {} | { caption: string } | { type: string } | null;
    refreshInterval: number | null;
    itemName: string;
    itemAmount: string;
    emptyPlaceholder: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    onClickTrigger: OnClickTriggerEnum;
    onClick: {} | null;
    onSelectionChange: {} | null;
    itemSelection: "None" | "Single" | "Multi";
    autoSelect: boolean;
    keepSelection: boolean;
    enableSelectAll: boolean;
    selectionCounterPosition: SelectionCounterPositionEnum;
    selectedCountTemplateSingular: string;
    selectedCountTemplatePlural: string;
    selectAllText: string;
    selectAllTemplate: string;
    allSelectedText: string;
    clearSelectionButtonLabel: string;
    pageSize: number | null;
    pagination: PaginationEnum;
    showPagingButtons: ShowPagingButtonsEnum;
    showNumberOfRows: boolean;
    dynamicPageSize: string;
    dynamicPage: string;
    totalCountValue: string;
    dynamicItemCount: string;
}
