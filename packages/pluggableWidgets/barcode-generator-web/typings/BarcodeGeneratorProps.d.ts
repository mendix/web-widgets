/**
 * This file was generated from BarcodeGenerator.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { DynamicValue, WebImage } from "mendix";
import { Big } from "big.js";
import { CSSProperties } from "react";

export type CodeFormatEnum = "CODE128" | "QRCode" | "DataMatrix" | "Custom";

export type ButtonPositionEnum = "top" | "bottom";

export type CustomCodeFormatEnum =
    "CODE128" | "EAN13" | "EAN8" | "UPC" | "CODE39" | "ITF14" | "MSI" | "pharmacode" | "codabar" | "CODE93";

export type AddonFormatEnum = "None" | "EAN5" | "EAN2";

export type QrLevelEnum = "L" | "M" | "Q" | "H";

export type DmShapeEnum = "square" | "rectangle";

export type LogLevelEnum = "None" | "Info" | "Debug";

export interface Translations {
    emptyMessage: [];
    downloadButtonCaption: [];
    downloadButtonAriaLabel: [];
    barcodeErrorTitle: [];
    barcodeErrorMessage: [];
    dataMatrixErrorTitle: [];
    dataMatrixErrorMessage: [];
}

export interface BarcodeGeneratorContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    texts: {
        translate: <K extends keyof Translations>(key: K, ...params: Translations[K]) => string;
    };
    codeValue: DynamicValue<string>;
    codeFormat: CodeFormatEnum;
    allowDownload: boolean;
    downloadFileName?: DynamicValue<string>;
    buttonPosition: ButtonPositionEnum;
    customCodeFormat: CustomCodeFormatEnum;
    enableEan128: boolean;
    enableFlat: boolean;
    lastChar: string;
    enableMod43: boolean;
    addonFormat: AddonFormatEnum;
    addonValue: DynamicValue<string>;
    addonSpacing: number;
    qrLevel: QrLevelEnum;
    qrSize: number;
    dmGs1Mode: boolean;
    dmShape: DmShapeEnum;
    dmSize: number;
    logLevel: LogLevelEnum;
    displayValue: boolean;
    showAsCard: boolean;
    codeWidth: number;
    codeHeight: number;
    codeMargin: number;
    qrMargin: number;
    dmMargin: number;
    qrTitle: DynamicValue<string>;
    showTitle: boolean;
    qrOverlay: boolean;
    qrOverlaySrc: DynamicValue<WebImage>;
    qrOverlayCenter: boolean;
    qrOverlayX: number;
    qrOverlayY: number;
    qrOverlayHeight: number;
    qrOverlayWidth: number;
    qrOverlayOpacity: Big;
    qrOverlayExcavate: boolean;
}

export interface BarcodeGeneratorPreviewProps {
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
    codeValue: string;
    codeFormat: CodeFormatEnum;
    allowDownload: boolean;
    downloadFileName: string;
    buttonPosition: ButtonPositionEnum;
    customCodeFormat: CustomCodeFormatEnum;
    enableEan128: boolean;
    enableFlat: boolean;
    lastChar: string;
    enableMod43: boolean;
    addonFormat: AddonFormatEnum;
    addonValue: string;
    addonSpacing: number | null;
    qrLevel: QrLevelEnum;
    qrSize: number | null;
    dmGs1Mode: boolean;
    dmShape: DmShapeEnum;
    dmSize: number | null;
    logLevel: LogLevelEnum;
    displayValue: boolean;
    showAsCard: boolean;
    codeWidth: number | null;
    codeHeight: number | null;
    codeMargin: number | null;
    qrMargin: number | null;
    dmMargin: number | null;
    qrTitle: string;
    showTitle: boolean;
    qrOverlay: boolean;
    qrOverlaySrc: { type: "static"; imageUrl: string } | { type: "dynamic"; entity: string } | null;
    qrOverlayCenter: boolean;
    qrOverlayX: number | null;
    qrOverlayY: number | null;
    qrOverlayHeight: number | null;
    qrOverlayWidth: number | null;
    qrOverlayOpacity: number | null;
    qrOverlayExcavate: boolean;
}
