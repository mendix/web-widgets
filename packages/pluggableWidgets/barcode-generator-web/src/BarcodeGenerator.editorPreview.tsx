import classNames from "classnames";
import { ReactElement } from "react";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { parseStyle } from "@mendix/widget-plugin-platform/preview/parse-style";
import { BarcodeGeneratorPreviewProps, Translations } from "../typings/BarcodeGeneratorProps";
import { DownloadIcon } from "./components/icons/DownloadIcon";
import { BarcodePreview } from "./components/preview/BarcodePreview";
import { DataMatrixPreview } from "./components/preview/DataMatrixPreview";
import { QRCodePreview } from "./components/preview/QRCodePreview";
import { barcodeGeneratorTextDefaults } from "./texts/system-texts.defaults";

const texts = new SystemTextsService<Translations>({ props: {} }, barcodeGeneratorTextDefaults);

function PreviewDownloadButton(props: BarcodeGeneratorPreviewProps): ReactElement | null {
    if (!props.allowDownload) {
        return null;
    }

    return (
        <a className="mx-link" role="button" aria-label={texts.translate("downloadButtonAriaLabel")} tabIndex={0}>
            <DownloadIcon /> {texts.translate("downloadButtonCaption")}
        </a>
    );
}

export function preview(props: BarcodeGeneratorPreviewProps): ReactElement {
    const styles = parseStyle(props.style);
    const isQrCode = props.codeFormat === "QRCode";
    const isDataMatrix = props.codeFormat === "DataMatrix";
    const downloadButton = <PreviewDownloadButton {...props} />;

    return (
        <div
            className={classNames(props.class, props.className, "barcode-generator", {
                "barcode-generator--as-card": props.showAsCard
            })}
            style={styles}
        >
            {isQrCode ? (
                <QRCodePreview {...props} downloadButton={downloadButton} />
            ) : isDataMatrix ? (
                <DataMatrixPreview {...props} downloadButton={downloadButton} />
            ) : (
                <BarcodePreview {...props} downloadButton={downloadButton} />
            )}
        </div>
    );
}

export function getPreviewCss(): string {
    return require("./ui/BarcodeGenerator.scss");
}
