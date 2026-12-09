/**
 * This file was generated from DatagridTextFilter.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ActionValue, AttributeMetaData, DynamicValue, EditableValue } from "mendix";
import { CSSProperties } from "react";

export type AttrChoiceEnum = "auto" | "linked";

export interface AttributesType {
    attribute: AttributeMetaData<string>;
}

export type DefaultFilterEnum =
    | "contains"
    | "startsWith"
    | "endsWith"
    | "greater"
    | "greaterEqual"
    | "equal"
    | "notEqual"
    | "smaller"
    | "smallerEqual"
    | "empty"
    | "notEmpty";

export interface AttributesPreviewType {
    attribute: string;
}

export interface Translations {
    screenReaderButtonCaption: [];
    screenReaderInputCaption: [];
    filterTypeContains: [];
    filterTypeStartsWith: [];
    filterTypeEndsWith: [];
    filterTypeGreaterThan: [];
    filterTypeGreaterThanOrEqual: [];
    filterTypeEqual: [];
    filterTypeNotEqual: [];
    filterTypeSmallerThan: [];
    filterTypeSmallerThanOrEqual: [];
    filterTypeEmpty: [];
    filterTypeNotEmpty: [];
}

export interface DatagridTextFilterContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    texts: {
        translate: <K extends keyof Translations>(key: K, ...params: Translations[K]) => string;
    };
    attrChoice: AttrChoiceEnum;
    attributes: AttributesType[];
    defaultValue?: DynamicValue<string>;
    defaultFilter: DefaultFilterEnum;
    placeholder?: DynamicValue<string>;
    adjustable: boolean;
    delay: number;
    valueAttribute?: EditableValue<string>;
    onChange?: ActionValue;
}

export interface DatagridTextFilterPreviewProps {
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
    attrChoice: AttrChoiceEnum;
    attributes: AttributesPreviewType[];
    defaultValue: string;
    defaultFilter: DefaultFilterEnum;
    placeholder: string;
    adjustable: boolean;
    delay: number | null;
    valueAttribute: string;
    onChange: {} | null;
}
