import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import Fieldset from "../../src/Fieldset";
import { AddressFields } from "../Demo";
import { defaultSettings, fieldsetPaneTitle, fieldsetTabs, PaneSettings } from "../fieldsetPane";
import { fieldsetProps } from "../useFieldset";

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const props = fieldsetProps({
        legend: settings.legend,
        name: settings.name,
        className: settings.className,
        tabIndex: settings.tabIndex === "0" ? 0 : undefined,
        content: <AddressFields />
    });
    const tabs = fieldsetTabs(settings, (key, value) =>
        setSettings(current => ({ ...current, [key]: value as never }))
    );
    return (
        <StudioPro title={fieldsetPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Fieldset is for.</strong> It groups related inputs under a legend, like a section of a
                form. A Mendix developer sets the legend with a text template, so it can hold attribute values, and puts
                the input widgets in the content area. The browser treats the group as one unit: a screen reader
                announces the group by its legend when someone moves into it. The Fieldset always shows its content, it
                does not collapse.
            </p>
            <div className="fieldset-demo">
                <Fieldset {...props} />
            </div>
        </StudioPro>
    );
}
