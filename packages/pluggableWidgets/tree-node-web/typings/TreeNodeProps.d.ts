/**
 * This file was generated from TreeNode.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import {
    DynamicValue,
    ListActionValue,
    ListAttributeValue,
    ListExpressionValue,
    ListReferenceValue,
    ListValue,
    ListWidgetValue,
    Option,
    WebIcon
} from "mendix";
import { ComponentType, CSSProperties, ReactNode } from "react";

export type HeaderTypeEnum = "text" | "custom";

export type OpenNodeOnEnum = "headerClick" | "iconClick";

export type ShowIconEnum = "left" | "right" | "no";

export interface TreeNodeContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    advancedMode: boolean;
    datasource: ListValue;
    parentAssociation?: ListReferenceValue;
    headerType: HeaderTypeEnum;
    openNodeOn: OpenNodeOnEnum;
    headerContent?: ListWidgetValue;
    headerCaption?: ListExpressionValue<string>;
    hasChildren: ListExpressionValue<boolean>;
    startExpanded: boolean;
    canExpand?: ListExpressionValue<boolean>;
    expandedAttribute?: ListAttributeValue<boolean>;
    children?: ListWidgetValue;
    animate: boolean;
    onChange?: ListActionValue<{ expanded: Option<boolean> }>;
    showIcon: ShowIconEnum;
    expandedIcon?: DynamicValue<WebIcon>;
    collapsedIcon?: DynamicValue<WebIcon>;
    animateIcon: boolean;
    noDataMessage?: DynamicValue<string>;
}

export interface TreeNodePreviewProps {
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
    advancedMode: boolean;
    datasource: {} | { caption: string } | { type: string } | null;
    parentAssociation: string;
    headerType: HeaderTypeEnum;
    openNodeOn: OpenNodeOnEnum;
    headerContent: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    headerCaption: string;
    hasChildren: string;
    startExpanded: boolean;
    canExpand: string;
    expandedAttribute: string;
    children: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    animate: boolean;
    onChange: {} | null;
    showIcon: ShowIconEnum;
    expandedIcon:
        | { type: "glyph"; iconClass: string }
        | { type: "image"; imageUrl: string; iconUrl: string }
        | { type: "icon"; iconClass: string }
        | undefined;
    collapsedIcon:
        | { type: "glyph"; iconClass: string }
        | { type: "image"; imageUrl: string; iconUrl: string }
        | { type: "icon"; iconClass: string }
        | undefined;
    animateIcon: boolean;
    noDataMessage: string;
}
