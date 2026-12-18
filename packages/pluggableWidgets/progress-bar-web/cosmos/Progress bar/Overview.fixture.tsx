import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { ProgressBar } from "../../src/ProgressBar";
import { ActionLog } from "../Demo";
import { defaultSettings, PaneSettings, progressBarPaneTitle, progressBarTabs } from "../progressBarPane";
import { useProgressBar } from "../useProgressBar";

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<PaneSettings>(defaultSettings);
    const [applied, setApplied] = useState(settings);
    // The value an attribute or expression would hold, when the widget is not given a typed-in number.
    const [progress, setProgress] = useState(60);
    const values =
        applied.type === "static"
            ? { current: applied.staticCurrentValue, min: applied.staticMinValue, max: applied.staticMaxValue }
            : { current: progress, min: 0, max: 100 };
    const { props, log } = useProgressBar({
        type: applied.type,
        values,
        showLabel: applied.showLabel,
        labelType: applied.labelType,
        labelText: applied.labelText,
        action: applied.onClick === "microflow" ? "run" : "none"
    });
    const tabs = progressBarTabs(settings, (key, value) => {
        const next = { ...settings, [key]: value };
        setSettings(next);
        if (errorsIn(progressBarTabs(next)).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={progressBarPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Progress bar is for.</strong> It shows a number as a share of a range, as a horizontal
                bar that fills from the left. A Mendix developer gives it the current value, the smallest value and the
                largest value, typed in, read from an attribute or worked out by an expression. The bar can show a label
                inside it, a text, the percentage or any widgets, and can run an action when someone clicks it. It suits
                the progress of a task, a quota or a score, where the share matters more than the exact number.
            </p>
            <div className="progress-demo">
                {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                <ProgressBar key={JSON.stringify(applied)} {...props} />
                {applied.type === "static" ? (
                    <p className="progress-note">
                        The numbers are typed into the widget, so change Current value, Minimum value or Maximum value
                        in the pane.
                    </p>
                ) : (
                    <label className="progress-field">
                        <span>Task.Progress (the value the widget reads)</span>
                        <input
                            type="range"
                            min={0}
                            max={100}
                            value={progress}
                            onChange={event => setProgress(Number(event.target.value))}
                        />
                        <output>{progress}</output>
                    </label>
                )}
                {applied.onClick === "microflow" && <ActionLog log={log} />}
            </div>
        </StudioPro>
    );
}
