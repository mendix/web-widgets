/**
 * This file was generated from ValueHarness.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ActionValue, DynamicValue, EditableValue, ListAttributeValue, ListReferenceValue, ListValue } from "mendix";
import { Big } from "big.js";
import { CSSProperties } from "react";

export interface ValueHarnessContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    harnessName: string;
    showValues: boolean;
    filterSavesToAttributes: boolean;
    stringAttr: EditableValue<string>;
    decimalAttr: EditableValue<Big>;
    enumAttr: EditableValue<string>;
    expression: DynamicValue<string>;
    action?: ActionValue;
    items: ListValue;
    nameAttr: ListAttributeValue<string>;
    amountAttr: ListAttributeValue<Big>;
    dateAttr: ListAttributeValue<Date>;
    statusAttr: ListAttributeValue<string>;
    categoryOptions: ListValue;
    categoryRef: ListReferenceValue;
    categoryCaption: ListAttributeValue<string>;
}

export interface ValueHarnessPreviewProps {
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
    filterSavesToAttributes: boolean;
    stringAttr: string;
    decimalAttr: string;
    enumAttr: string;
    expression: string;
    action: {} | null;
    items: {} | { caption: string } | { type: string } | null;
    nameAttr: string;
    amountAttr: string;
    dateAttr: string;
    statusAttr: string;
    categoryOptions: {} | { caption: string } | { type: string } | null;
    categoryRef: string;
    categoryCaption: string;
}
