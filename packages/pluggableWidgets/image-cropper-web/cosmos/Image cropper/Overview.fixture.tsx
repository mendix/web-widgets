import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { ActionLog, Cropper, SavedResultBox } from "../Demo";
import { imageCropperPaneTitle, imageCropperTabs, problemsOf } from "../imageCropperPane";
import { CropperSettings, defaultSettings, useImageCropper } from "../useImageCropper";

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<CropperSettings>(defaultSettings);
    const [applied, setApplied] = useState<CropperSettings>(defaultSettings);
    const { props, saved, log } = useImageCropper(applied);
    const tabs = imageCropperTabs(settings, (key, next) => {
        const updated = { ...settings, [key]: next };
        setSettings(updated);
        if (problemsOf(updated).length === 0) {
            setApplied(updated);
        }
    });
    return (
        <StudioPro title={imageCropperPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Image cropper is for.</strong> It lets a person crop a picture that is stored in an
                image attribute, and saves the cropped result back to the same attribute. A Mendix developer binds it to
                an image, chooses the shape and the aspect ratio of the crop area, which tools to show (rotate,
                grayscale, zoom, reset), and the format and size of the saved picture. It suits profile photos, product
                pictures and documents that need a fixed ratio.
            </p>
            <div className="cropper-demo">
                <div className="cropper-widget">
                    {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                    <Cropper key={JSON.stringify(applied)} props={props} />
                </div>
                <div className="cropper-side">
                    <SavedResultBox saved={saved} />
                    {applied.onCrop === "microflow" && <ActionLog log={log} />}
                </div>
            </div>
        </StudioPro>
    );
}
