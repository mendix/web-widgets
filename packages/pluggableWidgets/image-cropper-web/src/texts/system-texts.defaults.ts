import { SystemTextDefaults } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/ImageCropperProps";

/** The en_US system texts declared in ImageCropper.xml. */
export const imageCropperTextDefaults: SystemTextDefaults<Translations> = {
    grayscaleCaption: "Grayscale",
    resetCaption: "Reset",
    zoomCaption: "Zoom",
    noImageCaption: "No uploaded image to crop",
    rotateLeftLabel: "Rotate left",
    rotateRightLabel: "Rotate right",
    grayscaleAriaLabel: "Grayscale",
    resetAriaLabel: "Reset crop",
    zoomAriaLabel: "Zoom"
};
