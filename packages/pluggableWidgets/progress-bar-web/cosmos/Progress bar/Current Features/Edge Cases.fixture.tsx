import { Demo } from "../../Demo";

export default {
    Empty: () => (
        <Demo
            showLabel
            labelType="percentage"
            values={{ current: 0, min: 0, max: 100 }}
            hint="At the smallest value the bar is empty."
        />
    ),
    Full: () => (
        <Demo
            showLabel
            labelType="percentage"
            values={{ current: 100, min: 0, max: 100 }}
            hint="At the largest value the bar is full."
        />
    ),
    "Just above empty": () => (
        <Demo
            showLabel
            labelType="percentage"
            values={{ current: 1, min: 0, max: 100 }}
            hint="One of 100 is 1%, a thin sliver of the bar."
        />
    ),
    "Almost full": () => (
        <Demo
            showLabel
            labelType="percentage"
            values={{ current: 99, min: 0, max: 100 }}
            hint="99 of 100 is 99%, so a thin gap is left."
        />
    ),
    "Above the maximum": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            values={{ current: 120, min: 0, max: 100 }}
            hint="When the value is higher than the maximum, the bar is full and the widget shows its own error under it. Studio Pro blocks this for typed-in values, but an attribute can still hold it."
        />
    ),
    "Below the minimum": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            values={{ current: -10, min: 0, max: 100 }}
            hint="When the value is lower than the minimum, the bar is empty and the widget shows its own error under it."
        />
    ),
    "Maximum below the minimum": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            values={{ current: 30, min: 50, max: 20 }}
            hint="When the range itself is wrong, the widget shows an error about the range."
        />
    ),
    "Maximum below one": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            values={{ current: 0.2, min: 0, max: 0.5 }}
            hint="When the maximum is below 1, the widget adds the class widget-progress-bar-alert to the track, which a theme can style. The Atlas theme does not give it a style."
        />
    )
};
