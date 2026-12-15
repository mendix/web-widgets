import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/BarcodeGeneratorProps";

/** The en_US system texts declared in BarcodeGenerator.xml. */
export const barcodeGeneratorTextDefaults: SystemTextDefaults<Translations> = {
    emptyMessage: "No barcode value provided",
    downloadButtonCaption: "Download",
    downloadButtonAriaLabel: "Download code as file",
    barcodeErrorTitle: "Unable to generate barcode.",
    barcodeErrorMessage: "Please check the barcode value and format configuration.",
    dataMatrixErrorTitle: "Unable to generate Data Matrix.",
    dataMatrixErrorMessage: "Please check the value and format configuration."
};
