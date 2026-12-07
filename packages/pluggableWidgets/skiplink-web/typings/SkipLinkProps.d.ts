/**
 * This file was generated from SkipLink.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { DynamicValue } from "mendix";
import { CSSProperties } from "react";

export interface ListContentIdType {
    LinkTextInList: DynamicValue<string>;
    contentIdInList: DynamicValue<string>;
}

export interface ListContentIdPreviewType {
    LinkTextInList: string;
    contentIdInList: string;
}

export interface SkipLinkContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    linkText: DynamicValue<string>;
    mainContentId: string;
    listContentId: ListContentIdType[];
    skipToPrefix: DynamicValue<string>;
    rootElementId: string;
}

export interface SkipLinkPreviewProps {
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
    linkText: string;
    mainContentId: string;
    listContentId: ListContentIdPreviewType[];
    skipToPrefix: string;
    rootElementId: string;
}
