import type { ReactCropProps } from "react-image-crop";
import { Translations } from "../../typings/ImageCropperProps";

export type CropAriaLabels = NonNullable<ReactCropProps["ariaLabels"]>;

export function cropAriaLabels(translate: (key: keyof Translations) => string): CropAriaLabels {
    return {
        cropArea: translate("cropAreaAriaLabel"),
        nwDragHandle: translate("nwDragHandleAriaLabel"),
        nDragHandle: translate("nDragHandleAriaLabel"),
        neDragHandle: translate("neDragHandleAriaLabel"),
        eDragHandle: translate("eDragHandleAriaLabel"),
        seDragHandle: translate("seDragHandleAriaLabel"),
        sDragHandle: translate("sDragHandleAriaLabel"),
        swDragHandle: translate("swDragHandleAriaLabel"),
        wDragHandle: translate("wDragHandleAriaLabel")
    };
}
