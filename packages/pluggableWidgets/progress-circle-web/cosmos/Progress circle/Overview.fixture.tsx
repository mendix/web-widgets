import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { ProgressCircle } from "../../src/ProgressCircle";
import type { ProgressCircleContainerProps } from "../../typings/ProgressCircleProps";
import { ActionLog, Stage } from "../Demo";
import { ClickSetting, PaneView, progressCirclePaneTitle, progressCircleTabs } from "../progressCirclePane";
import { numberAttribute, numberExpression, useProgressCircle } from "../useProgressCircle";

type Settings = Partial<ProgressCircleContainerProps>;

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        staticCurrentValue: 65,
        showLabel: true,
        labelType: "percentage"
    });
    const [applied, setApplied] = useState(settings);
    const [view, setView] = useState<PaneView>({ click: "nothing", colour: "", thickness: "" });
    const [task, setTask] = useState({ done: 65, start: 0, total: 100 });
    const { props, log } = useProgressCircle(
        {
            style: { width: 160 },
            class: [view.colour, view.thickness].filter(Boolean).join(" "),
            dynamicCurrentValue: numberAttribute(task.done),
            dynamicMinValue: numberAttribute(task.start),
            dynamicMaxValue: numberAttribute(task.total),
            expressionCurrentValue: numberExpression(task.done),
            expressionMinValue: numberExpression(task.start),
            expressionMaxValue: numberExpression(task.total),
            labelText: dynamic.available("Progress"),
            customLabel: (
                <span>
                    <strong>{task.done}</strong> of {task.total}
                </span>
            ),
            ...applied
        },
        view.click === "microflow" ? "runs" : "none"
    );
    const tabs = progressCircleTabs({ ...props, ...settings }, view, (key, next) => {
        if (key === "click") {
            setView(current => ({ ...current, click: next as ClickSetting }));
        } else if (key === "colour" || key === "thickness") {
            setView(current => ({ ...current, [key]: String(next) }));
        } else {
            const following = {
                ...settings,
                [key]: key === "labelText" ? dynamic.available(String(next)) : next
            };
            setSettings(following);
            if (errorsIn(progressCircleTabs({ ...props, ...following }, view)).length === 0) {
                setApplied(following);
            }
        }
    });
    const driven = props.type !== "static";
    return (
        <StudioPro title={progressCirclePaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Progress circle is for.</strong> It shows how far along something is, as a ring that
                fills up. A Mendix developer gives it a current value, a minimum and a maximum, typed in, read from
                attributes or calculated by expressions, and can add a label in the middle: text, the percentage, or any
                widgets. It suits a single measure that is easy to read at a glance, like a completed share of a goal.
                For several steps in a row, a progress bar is the better fit.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Stage
                caption={
                    driven
                        ? "The values come from the Task object. Move the slider to change them."
                        : "The values are typed in the widget. Switch the type to Attribute or Expression to drive the circle from the page."
                }
            >
                <ProgressCircle key={JSON.stringify(applied)} {...props} />
            </Stage>
            {driven && (
                <div className="proto-circle-controls">
                    <label>
                        Task.Done
                        <input
                            type="range"
                            min={task.start}
                            max={task.total}
                            value={task.done}
                            onChange={event => setTask(current => ({ ...current, done: Number(event.target.value) }))}
                        />
                        <span className="proto-circle-value">{task.done}</span>
                    </label>
                </div>
            )}
            {props.onClick && <ActionLog log={log} />}
        </StudioPro>
    );
}
