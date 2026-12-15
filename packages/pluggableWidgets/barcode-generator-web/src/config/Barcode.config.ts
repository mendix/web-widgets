import { SystemTexts } from "@mendix/widget-plugin-grid/system-texts/main";
import {
    AddonFormatEnum,
    BarcodeGeneratorContainerProps,
    CodeFormatEnum,
    CustomCodeFormatEnum,
    QrLevelEnum,
    Translations
} from "../../typings/BarcodeGeneratorProps";

interface DownloadButtonConfig {
    caption: string;
    label: string;
    fileName?: string;
    buttonPosition: "top" | "bottom";
}

export interface CodeBaseTypeConfig extends Pick<BarcodeGeneratorContainerProps, "logLevel"> {
    codeValue: string;
    margin: number;
    downloadButton?: DownloadButtonConfig;
}

/** Configuration for barcode (non-QR) rendering */
export interface BarcodeTypeConfig extends CodeBaseTypeConfig {
    type: "barcode";
    errorTitle: string;
    errorMessage: string;
    width: number;
    height: number;
    format: CodeFormatEnum | CustomCodeFormatEnum;
    displayValue: boolean;

    // Advanced barcode options
    enableEan128: boolean;
    enableFlat: boolean;
    lastChar: string;
    enableMod43: boolean;
    addonValue: string;
    addonFormat: AddonFormatEnum | null | undefined;
    addonSpacing: number;
}

/** Configuration for QR code rendering */
export interface QRCodeTypeConfig extends CodeBaseTypeConfig {
    type: "qrcode";
    size: number;
    title: string;
    showTitle: boolean;
    level: QrLevelEnum;
    overlay?: {
        src: string;
        x: number | undefined;
        y: number | undefined;
        height: number;
        width: number;
        opacity: number;
        excavate: boolean;
    };
}

/** Configuration for Data Matrix rendering */
export interface DataMatrixTypeConfig extends CodeBaseTypeConfig {
    type: "datamatrix";
    errorTitle: string;
    errorMessage: string;
    size: number;
    gs1Mode: boolean;
    shape: "square" | "rectangle";
}

export type BarcodeConfig = BarcodeTypeConfig | QRCodeTypeConfig | DataMatrixTypeConfig;

export function barcodeConfig(props: BarcodeGeneratorContainerProps, texts: SystemTexts<Translations>): BarcodeConfig {
    const codeValue = props.codeValue?.value ?? "";
    const format = props.codeFormat === "Custom" ? props.customCodeFormat : props.codeFormat;

    const downloadButtonConfig = props.allowDownload
        ? {
              caption: texts.translate("downloadButtonCaption"),
              label: texts.translate("downloadButtonAriaLabel"),
              fileName: getFileName(props.downloadFileName?.value),
              buttonPosition: props.buttonPosition ?? "bottom"
          }
        : undefined;

    const baseConfig: CodeBaseTypeConfig = {
        codeValue,
        // 1D barcodes measure the margin in pixels; QR and Data Matrix in module units
        margin: getMargin(props, format) ?? 2,
        logLevel: props.logLevel,
        downloadButton: downloadButtonConfig
    };

    if (format === "DataMatrix") {
        return {
            type: "datamatrix",
            ...baseConfig,
            errorTitle: texts.translate("dataMatrixErrorTitle"),
            errorMessage: texts.translate("dataMatrixErrorMessage"),
            size: props.dmSize ?? 128,
            gs1Mode: props.dmGs1Mode ?? false,
            shape: props.dmShape ?? "square"
        };
    }

    if (format === "QRCode") {
        return {
            type: "qrcode",
            ...baseConfig,
            size: props.qrSize ?? 128,
            showTitle: props.showTitle,
            title: props.qrTitle.status === "available" ? props.qrTitle.value : "QR Code",
            level: props.qrLevel ?? "L",
            overlay:
                props.qrOverlaySrc?.status === "available"
                    ? {
                          src: props.qrOverlaySrc.value.uri,
                          x: props.qrOverlayX === 0 ? undefined : props.qrOverlayX,
                          y: props.qrOverlayY === 0 ? undefined : props.qrOverlayY,
                          height: props.qrOverlayHeight ?? 24,
                          width: props.qrOverlayWidth ?? 24,
                          opacity: props.qrOverlayOpacity?.toNumber() ?? 1,
                          excavate: props.qrOverlayExcavate ?? true
                      }
                    : undefined
        };
    }

    return {
        type: "barcode",
        ...baseConfig,
        errorTitle: texts.translate("barcodeErrorTitle"),
        errorMessage: texts.translate("barcodeErrorMessage"),
        width: props.codeWidth ?? 128,
        height: props.codeHeight ?? 128,
        format,
        displayValue: props.displayValue ?? false,

        // Advanced barcode options
        enableEan128: props.enableEan128 ?? false,
        enableFlat: props.enableFlat ?? false,
        lastChar: props.lastChar ?? "",
        enableMod43: props.enableMod43 ?? false,
        addonValue: props.addonValue?.status === "available" ? (props.addonValue.value ?? "") : "",
        addonFormat: props.addonFormat,
        addonSpacing: props.addonSpacing ?? 20
    };
}

function getMargin(
    props: BarcodeGeneratorContainerProps,
    format: CodeFormatEnum | CustomCodeFormatEnum
): number | undefined {
    if (format === "QRCode") {
        return props.qrMargin;
    }
    if (format === "DataMatrix") {
        return props.dmMargin;
    }
    return props.codeMargin;
}

function getFileName(customFileName: string | undefined): string | undefined {
    // Use custom filename if provided
    if (customFileName && customFileName.trim()) {
        return customFileName.trim().endsWith(".png") ? customFileName.trim() : `${customFileName.trim()}.png`;
    }

    return undefined; // Let the download function generate a default filename based on content and timestamp
}
