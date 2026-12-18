import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { BadgeButton } from "../../src/BadgeButton";
import { badgeButtonPaneTitle, badgeButtonTabs, defaultSettings, PaneSettings } from "../badgeButtonPane";
import { ActionLog } from "../Demo";
import { useBadgeButton } from "../useBadgeButton";

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const { props, log } = useBadgeButton({
        label: settings.label,
        value: settings.value,
        className: settings.className,
        action: settings.onClick === "microflow" ? "runs" : "none"
    });
    const tabs = badgeButtonTabs(settings, (key, value) => setSettings(current => ({ ...current, [key]: value })));
    return (
        <StudioPro title={badgeButtonPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Badge button is for.</strong> It is a button with a small badge on it, for a number or
                a short text that goes with the action, like the unread messages behind an Inbox button. A Mendix
                developer sets the caption and the badge text, which can come from attributes or expressions, and
                chooses what happens on click. The button style comes from its class, as for any Atlas button.
            </p>
            <div className="badge-button-demo">
                <div>
                    <BadgeButton {...props} />
                </div>
                {settings.onClick === "microflow" && <ActionLog log={log} />}
            </div>
        </StudioPro>
    );
}
