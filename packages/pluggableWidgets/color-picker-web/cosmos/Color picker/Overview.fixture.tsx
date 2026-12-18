import { ReactElement, useId, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { colorPickerPaneTitle, colorPickerTabs, defaultSettings, PaneSettings } from "../colorPickerPane";
import { ActionLog, Labelled, ValueBox, Widget } from "../Demo";
import { palette, useColorPicker } from "../useColorPicker";

function Live({ settings }: { settings: PaneSettings }): ReactElement {
    const id = `colorpicker${useId().replace(/:/g, "")}`;
    const { props, color, log } = useColorPicker({
        id,
        advanced: settings.advanced,
        mode: settings.mode,
        type: settings.type,
        format: settings.format,
        defaultColors: settings.palette ? palette(settings.format) : [],
        readOnly: settings.editability === "never",
        withAction: settings.action === "microflow"
    });
    return (
        <div className="cp-demo">
            <Labelled id={id} label={settings.label}>
                <Widget props={props} open={false} />
            </Labelled>
            <div className="cp-side">
                <ValueBox color={color} />
                {settings.action === "microflow" && <ActionLog log={log} />}
            </div>
        </div>
    );
}

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const tabs = colorPickerTabs(settings, (key, value) => setSettings(current => ({ ...current, [key]: value })));
    return (
        <StudioPro title={colorPickerPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Color picker is for.</strong> It lets a person choose a colour and saves it as text in
                a String attribute, in hexadecimal, RGB or RGBA form. A Mendix developer binds it to that attribute,
                picks how it looks (a button, an input box or an inline picker) and can run an action when the colour
                changes. It suits settings such as a theme colour or a label colour that an app stores and applies
                later.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. The
                picker is not opened on load: while it is open, a layer over the page closes it on the first click, which would
                swallow a click on the pane. */}
            <Live key={JSON.stringify(settings)} settings={settings} />
        </StudioPro>
    );
}
