import { ReactElement, useState } from "react";
import { StudioPro, errorsIn } from "../../../gallery-web/cosmos/StudioPro";
import { Demo, SampleContent } from "../Demo";
import { defaultSettings, imagePaneTitle, imageTabs, PaneSettings, settingsAsProps } from "../imagePane";

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const change = (patch: Partial<PaneSettings>): void => {
        const next = { ...settings, ...patch };
        // Studio Pro does not run an app that has errors, so a setting the editor config rejects is not applied.
        if (errorsIn(imageTabs(next)).length === 0) {
            setSettings(next);
        }
    };
    const tabs = imageTabs(settings, change);
    return (
        <StudioPro title={imagePaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Image is for.</strong> It shows a picture: an image from the database, an image from an
                address, or an icon. A Mendix developer sets how big it is, what a click does (enlarge it in a full
                screen view, or run an action), and the alternative text for people who cannot see it. It can also draw
                the picture as a background behind other widgets.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Demo
                key={JSON.stringify([settingsAsProps(settings), settings.icon])}
                source={settings.datasource}
                picture={settings.picture}
                icon={settings.icon}
                background={settings.isBackgroundImage}
                content={<SampleContent />}
                onClickType={settings.onClickType}
                action={settings.onClick === "microflow" ? "run" : "none"}
                alt={settings.alt === "" ? null : settings.alt}
                props={settingsAsProps(settings)}
                parent={{ width: 420 }}
                inspect={false}
                showLog={settings.onClickType === "action" && settings.onClick === "microflow"}
            />
        </StudioPro>
    );
}
