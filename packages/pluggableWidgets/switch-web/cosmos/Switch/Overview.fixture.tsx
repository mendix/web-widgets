import { ReactElement, useId, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { Switch } from "../../src/Switch";
import { ActionLog, Labelled, ValueBox } from "../Demo";
import { defaultSettings, PaneSettings, switchPaneTitle, switchTabs } from "../switchPane";
import { useSwitch } from "../useSwitch";

export default function Overview(): ReactElement {
    const id = `switch${useId().replace(/:/g, "")}`;
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const { props, checked, log } = useSwitch({
        id,
        readOnly: settings.editability === "never",
        withAction: settings.onChange === "microflow"
    });
    const tabs = switchTabs(settings, (key, value) => setSettings(current => ({ ...current, [key]: value })));
    return (
        <StudioPro title={switchPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Switch is for.</strong> It turns one Boolean attribute on or off, like a setting or a
                yes/no choice that takes effect straight away. A Mendix developer binds it to a Boolean attribute and
                can run an action every time it changes. It suits settings and preferences. For a choice that is only
                saved when the form is submitted, a checkbox is the usual choice.
            </p>
            <div className="switch-demo">
                <Labelled id={id} label={settings.label}>
                    <Switch {...props} />
                </Labelled>
                <ValueBox checked={checked} />
                {settings.onChange === "microflow" && <ActionLog log={log} />}
            </div>
        </StudioPro>
    );
}
