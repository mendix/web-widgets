import { Demo } from "../../Demo";

const values = { current: 45, min: 0, max: 100 };

export default {
    "With an action": () => (
        <Demo
            showLog
            action="run"
            showLabel
            labelType="percentage"
            values={values}
            hint="With an On click action, the widget adds the class widget-progress-bar-clickable to the track and runs the action once per click. The Atlas theme gives the track no pointer cursor."
        />
    ),
    "Without an action": () => (
        <Demo
            showLog
            showLabel
            labelType="percentage"
            values={values}
            hint="Without an action, clicking the bar does nothing."
        />
    )
};
