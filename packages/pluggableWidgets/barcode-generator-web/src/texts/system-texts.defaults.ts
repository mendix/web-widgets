import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/BarcodeGeneratorProps";

/** The en_US system texts declared in BarcodeGenerator.xml. */
export const barcodeGeneratorTextDefaults: SystemTextDefaults<Translations> = {
    emptyMessage: "No barcode value provided",
    downloadButtonCaption: "Download",
    downloadButtonAriaLabel: "Download code as file",
    barcodeErrorMessage: "Unable to generate barcode. Please check the barcode value and format configuration.",
    dataMatrixErrorMessage: "Unable to generate Data Matrix. Please check the value and format configuration."
};
