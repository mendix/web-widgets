import { ReactElement, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import Badge from "../../src/Badge";
import { badgePaneTitle, badgeTabs, defaultSettings, PaneSettings } from "../badgePane";
import { ActionLog } from "../Demo";
import { useBadge } from "../useBadge";

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const { props, log } = useBadge({
        type: settings.type,
        value: settings.value,
        className: settings.className,
        action: settings.onClick === "microflow" ? "run" : "none"
    });
    const tabs = badgeTabs(settings, (key, value) => setSettings(current => ({ ...current, [key]: value })));
    return (
        <StudioPro title={badgePaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Badge is for.</strong> It shows a short text, such as a status, a count or a tag, in a
                small pill (a badge) or in a label with smaller corners. A Mendix developer sets the text with a text
                template, so it can hold attribute values, chooses badge or label, and can run an action when someone
                clicks it. The colour comes from an Atlas class, such as label-success, that the developer puts in the
                Class property.
            </p>
            <div className="badge-demo">
                <div className="badge-row">
                    <Badge {...props} />
                </div>
                {settings.onClick === "microflow" && <ActionLog log={log} />}
            </div>
        </StudioPro>
    );
}
