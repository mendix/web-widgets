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
    zoomAriaLabel: "Zoom",
    loadErrorMessage: "Could not load this image. If it is a remote image, the server must allow cross-origin access.",
    cropAreaAriaLabel: "Use the arrow keys to move the crop selection area",
    nwDragHandleAriaLabel: "Use the arrow keys to move the north west drag handle to change the crop selection area",
    nDragHandleAriaLabel:
        "Use the up and down arrow keys to move the north drag handle to change the crop selection area",
    neDragHandleAriaLabel: "Use the arrow keys to move the north east drag handle to change the crop selection area",
    eDragHandleAriaLabel:
        "Use the left and right arrow keys to move the east drag handle to change the crop selection area",
    seDragHandleAriaLabel: "Use the arrow keys to move the south east drag handle to change the crop selection area",
    sDragHandleAriaLabel:
        "Use the up and down arrow keys to move the south drag handle to change the crop selection area",
    swDragHandleAriaLabel: "Use the arrow keys to move the south west drag handle to change the crop selection area",
    wDragHandleAriaLabel:
        "Use the left and right arrow keys to move the west drag handle to change the crop selection area"
};
