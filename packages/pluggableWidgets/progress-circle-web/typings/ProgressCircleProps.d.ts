/**
 * This file was generated from ProgressCircle.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ActionValue, DynamicValue, EditableValue } from "mendix";
import { ComponentType, CSSProperties, ReactNode } from "react";
import { Big } from "big.js";

export type TypeEnum = "static" | "dynamic" | "expression";

export type LabelTypeEnum = "text" | "percentage" | "custom";

export interface ProgressCircleContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    type: TypeEnum;
    staticCurrentValue: number;
    dynamicCurrentValue?: EditableValue<Big>;
    expressionCurrentValue?: DynamicValue<Big>;
    staticMinValue: number;
    dynamicMinValue?: EditableValue<Big>;
    expressionMinValue?: DynamicValue<Big>;
    staticMaxValue: number;
    dynamicMaxValue?: EditableValue<Big>;
    expressionMaxValue?: DynamicValue<Big>;
    allowValueAboveMax: boolean;
    onClick?: ActionValue;
    showLabel: boolean;
    labelType: LabelTypeEnum;
    labelText?: DynamicValue<string>;
    customLabel?: ReactNode;
    ariaLabel?: DynamicValue<string>;
}

export interface ProgressCirclePreviewProps {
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
    type: TypeEnum;
    staticCurrentValue: number | null;
    dynamicCurrentValue: string;
    expressionCurrentValue: string;
    staticMinValue: number | null;
    dynamicMinValue: string;
    expressionMinValue: string;
    staticMaxValue: number | null;
    dynamicMaxValue: string;
    expressionMaxValue: string;
    allowValueAboveMax: boolean;
    onClick: {} | null;
    showLabel: boolean;
    labelType: LabelTypeEnum;
    labelText: string;
    customLabel: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    ariaLabel: string;
}
