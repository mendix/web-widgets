import { ReactElement, useId, useState } from "react";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { StarRating } from "../../src/StarRating";
import { ActionLog, Labelled, ValueBox } from "../Demo";
import { defaultSettings, PaneSettings, problemsOf, ratingPaneTitle, ratingTabs } from "../ratingPane";
import { useRating } from "../useRating";

export default function Overview(): ReactElement {
    const id = `rating${useId().replace(/:/g, "")}`;
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const [applied, setApplied] = useState<PaneSettings>(defaultSettings);
    const { props, value, log } = useRating({
        id,
        value: 3,
        maximumStars: applied.maximumStars,
        animation: applied.animation,
        icon: applied.icon,
        emptyIcon: applied.emptyIcon,
        readOnly: applied.editability === "never",
        withAction: applied.onChange === "microflow"
    });
    const tabs = ratingTabs(settings, (key, next) => {
        const updated = { ...settings, [key]: next };
        setSettings(updated);
        if (problemsOf(updated).length === 0) {
            setApplied(updated);
        }
    });
    return (
        <StudioPro title={ratingPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Rating is for.</strong> It lets a person give a score by clicking stars, or shows a
                score that is already saved. A Mendix developer binds it to a number attribute (Integer, Long or
                Decimal), chooses how many icons it has, and can run an action each time the score changes. It suits
                reviews, feedback forms and priorities. Setting the attribute read-only turns it into a display of the
                score.
            </p>
            <div className="rating-demo">
                <Labelled label={settings.label}>
                    {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                    <StarRating
                        key={JSON.stringify([applied.maximumStars, applied.animation, applied.icon, applied.emptyIcon])}
                        {...props}
                    />
                </Labelled>
                <ValueBox value={value} />
                {applied.onChange === "microflow" && <ActionLog log={log} />}
            </div>
        </StudioPro>
    );
}
