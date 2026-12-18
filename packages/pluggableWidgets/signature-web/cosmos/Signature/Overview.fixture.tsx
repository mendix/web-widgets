import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { Demo } from "../Demo";
import { defaultPaneSettings, PaneSettings, signaturePaneTitle, signatureTabs } from "../signaturePane";

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<PaneSettings>(defaultPaneSettings);
    const tabs = signatureTabs(settings, (key, next) => setSettings(current => ({ ...current, [key]: next })));
    const { label, fileName, hasSignatureAttribute, onSignEndAction, editability, ...widgetSettings } = settings;
    return (
        <StudioPro title={signaturePaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Signature is for.</strong> It gives a person a box to draw a signature in with a
                pointer, such as a mouse. The widget saves the drawing as a PNG image in an image attribute. A Mendix
                developer can also bind a Boolean attribute that says whether the box has a drawing, and run an action
                each time the person lifts the pen. It suits forms that need a hand-drawn signature. Setting the image
                attribute read-only turns the box off.
            </p>
            <Demo
                label={label}
                settings={widgetSettings}
                fileName={fileName}
                readOnly={editability === "never"}
                withHasSignature={hasSignatureAttribute === "bound"}
                withAction={onSignEndAction === "microflow"}
                remountKey={JSON.stringify([widgetSettings, fileName, hasSignatureAttribute, onSignEndAction])}
            />
        </StudioPro>
    );
}
