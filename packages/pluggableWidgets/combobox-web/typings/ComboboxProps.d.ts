/**
 * This file was generated from Combobox.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import {
    ActionValue,
    DynamicValue,
    EditableValue,
    ListAttributeValue,
    ListExpressionValue,
    ListValue,
    ListWidgetValue,
    Option,
    ReferenceSetValue,
    ReferenceValue,
    SelectionMultiValue,
    SelectionSingleValue
} from "mendix";
import { ComponentType, ReactNode } from "react";
import { Big } from "big.js";

export type SourceEnum = "context" | "database" | "static";

export type OptionsSourceTypeEnum = "association" | "enumeration" | "boolean";

export type OptionsSourceAssociationCaptionTypeEnum = "attribute" | "expression";

export type OptionsSourceDatabaseCaptionTypeEnum = "attribute" | "expression";

export interface OptionsSourceStaticDataSourceType {
    staticDataSourceValue: DynamicValue<string | Big | boolean | Date>;
    staticDataSourceCustomContent: ReactNode;
    staticDataSourceCaption: DynamicValue<string>;
}

export type OptionsSourceAssociationCustomContentTypeEnum = "yes" | "listItem" | "no";

export type OptionsSourceDatabaseCustomContentTypeEnum = "yes" | "listItem" | "no";

export type StaticDataSourceCustomContentTypeEnum = "yes" | "listItem" | "no";

export type SelectionMethodEnum = "checkbox" | "rowclick";

export type SelectedItemsStyleEnum = "text" | "boxes";

export type CustomEditabilityEnum = "default" | "never" | "conditionally";

export type ReadOnlyStyleEnum = "bordered" | "text";

export type LoadingTypeEnum = "spinner" | "skeleton";

export type SelectedItemsSortingEnum = "caption" | "none";

export type FilterTypeEnum = "contains" | "containsExact" | "startsWith" | "none";

export interface OptionsSourceStaticDataSourcePreviewType {
    staticDataSourceValue: string;
    staticDataSourceCustomContent: {
        widgetCount: number;
        renderer: ComponentType<{ children: ReactNode; caption?: string }>;
    };
    staticDataSourceCaption: string;
}

export interface Translations {
    selectAllButtonCaption: [];
    clearButtonAriaLabel: [];
    removeValueAriaLabel: [];
    a11ySelectedValue: [params: [selectedValues: string]];
    a11yOptionSelected: [params: [selectedOption: string]];
    a11yValueRemoved: [params: [removedValue: string]];
    a11yNoOptionSelected: [];
    a11yOptionsAvailable: [params: [count: string]];
    a11yNoOptions: [];
    a11yInstructions: [];
}

export interface ComboboxContainerProps {
    name: string;
    tabIndex?: number;
    id: string;
    texts: {
        translate: <K extends keyof Translations>(key: K, ...params: Translations[K]) => string;
    };
    source: SourceEnum;
    optionsSourceType: OptionsSourceTypeEnum;
    attributeEnumeration: EditableValue<string>;
    attributeBoolean: EditableValue<boolean>;
    optionsSourceDatabaseDataSource?: ListValue;
    optionsSourceDatabaseItemSelection?: SelectionSingleValue | SelectionMultiValue;
    optionsSourceAssociationCaptionType: OptionsSourceAssociationCaptionTypeEnum;
    optionsSourceDatabaseCaptionType: OptionsSourceDatabaseCaptionTypeEnum;
    optionsSourceAssociationCaptionAttribute?: ListAttributeValue<string>;
    optionsSourceDatabaseCaptionAttribute?: ListAttributeValue<string>;
    optionsSourceAssociationCaptionExpression?: ListExpressionValue<string>;
    optionsSourceDatabaseCaptionExpression?: ListExpressionValue<string>;
    databaseAttributeString?: EditableValue<string | Big>;
    optionsSourceDatabaseValueAttribute?: ListAttributeValue<string | Big>;
    attributeAssociation: ReferenceValue | ReferenceSetValue;
    optionsSourceAssociationDataSource?: ListValue;
    staticAttribute: EditableValue<string | Big | boolean | Date>;
    optionsSourceStaticDataSource: OptionsSourceStaticDataSourceType[];
    emptyOptionText?: DynamicValue<string>;
    noOptionsText?: DynamicValue<string>;
    clearable: boolean;
    optionsSourceAssociationCustomContentType: OptionsSourceAssociationCustomContentTypeEnum;
    optionsSourceAssociationCustomContent?: ListWidgetValue;
    optionsSourceDatabaseCustomContentType: OptionsSourceDatabaseCustomContentTypeEnum;
    optionsSourceDatabaseCustomContent?: ListWidgetValue;
    staticDataSourceCustomContentType: StaticDataSourceCustomContentTypeEnum;
    showFooter: boolean;
    menuFooterContent?: ReactNode;
    selectionMethod: SelectionMethodEnum;
    selectedItemsStyle: SelectedItemsStyleEnum;
    selectAllButton: boolean;
    customEditability: CustomEditabilityEnum;
    customEditabilityExpression: DynamicValue<boolean>;
    readOnlyStyle: ReadOnlyStyleEnum;
    onEnterEvent?: ActionValue;
    onLeaveEvent?: ActionValue;
    onChangeFilterInputEvent?: ActionValue<{ filterInput: Option<string> }>;
    ariaRequired: DynamicValue<boolean>;
    ariaLabel?: DynamicValue<string>;
    lazyLoading: boolean;
    loadingType: LoadingTypeEnum;
    selectedItemsSorting: SelectedItemsSortingEnum;
    filterType: FilterTypeEnum;
    filterInputDebounceInterval: number;
}

export interface ComboboxPreviewProps {
    readOnly: boolean;
    renderMode: "design" | "xray" | "structure";
    translate: (text: string) => string;
    source: SourceEnum;
    optionsSourceType: OptionsSourceTypeEnum;
    attributeEnumeration: string;
    attributeBoolean: string;
    optionsSourceDatabaseDataSource: {} | { caption: string } | { type: string } | null;
    optionsSourceDatabaseItemSelection: "Single" | "Multi" | "None";
    optionsSourceAssociationCaptionType: OptionsSourceAssociationCaptionTypeEnum;
    optionsSourceDatabaseCaptionType: OptionsSourceDatabaseCaptionTypeEnum;
    optionsSourceAssociationCaptionAttribute: string;
    optionsSourceDatabaseCaptionAttribute: string;
    optionsSourceAssociationCaptionExpression: string;
    optionsSourceDatabaseCaptionExpression: string;
    databaseAttributeString: string;
    optionsSourceDatabaseValueAttribute: string;
    attributeAssociation: string;
    optionsSourceAssociationDataSource: {} | { caption: string } | { type: string } | null;
    staticAttribute: string;
    optionsSourceStaticDataSource: OptionsSourceStaticDataSourcePreviewType[];
    emptyOptionText: string;
    noOptionsText: string;
    clearable: boolean;
    optionsSourceAssociationCustomContentType: OptionsSourceAssociationCustomContentTypeEnum;
    optionsSourceAssociationCustomContent: {
        widgetCount: number;
        renderer: ComponentType<{ children: ReactNode; caption?: string }>;
    };
    optionsSourceDatabaseCustomContentType: OptionsSourceDatabaseCustomContentTypeEnum;
    optionsSourceDatabaseCustomContent: {
        widgetCount: number;
        renderer: ComponentType<{ children: ReactNode; caption?: string }>;
    };
    staticDataSourceCustomContentType: StaticDataSourceCustomContentTypeEnum;
    showFooter: boolean;
    menuFooterContent: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    selectionMethod: SelectionMethodEnum;
    selectedItemsStyle: SelectedItemsStyleEnum;
    selectAllButton: boolean;
    customEditability: CustomEditabilityEnum;
    customEditabilityExpression: string;
    readOnlyStyle: ReadOnlyStyleEnum;
    onChangeEvent: {} | null;
    onChangeDatabaseEvent: {} | null;
    onEnterEvent: {} | null;
    onLeaveEvent: {} | null;
    onChangeFilterInputEvent: {} | null;
    ariaRequired: string;
    ariaLabel: string;
    lazyLoading: boolean;
    loadingType: LoadingTypeEnum;
    selectedItemsSorting: SelectedItemsSortingEnum;
    filterType: FilterTypeEnum;
    filterInputDebounceInterval: number | null;
}
