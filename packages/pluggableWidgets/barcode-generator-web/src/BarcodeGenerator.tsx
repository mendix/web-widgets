import classNames from "classnames";
import { ReactElement } from "react";
import { BarcodeGeneratorContainerProps } from "../typings/BarcodeGeneratorProps";
import { BarcodeRenderer } from "./components/Barcode";
import { DataMatrixRenderer } from "./components/DataMatrix";
import { QRCodeRenderer } from "./components/QRCode";
import { barcodeConfig } from "./config/Barcode.config";
import { useTexts } from "./texts/useTexts";

import "./ui/BarcodeGenerator.scss";

export default function BarcodeGenerator(props: BarcodeGeneratorContainerProps): ReactElement {
    const texts = useTexts(props.texts);
    const config = barcodeConfig(props, texts);

    if (!config.codeValue) {
        return <span>{texts.translate("emptyMessage")}</span>;
    }

    return (
        <div
            className={classNames(props.class, "barcode-generator", {
                "barcode-generator--as-card": props.showAsCard
            })}
            tabIndex={props.tabIndex}
            style={props.style}
        >
            {config.type === "qrcode" ? (
                <QRCodeRenderer config={config} />
            ) : config.type === "datamatrix" ? (
                <DataMatrixRenderer config={config} />
            ) : (
                <BarcodeRenderer config={config} />
            )}
        </div>
    );
}
