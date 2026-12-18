import { Demo } from "../../Demo";

export default {
    "With an action": () => (
        <Demo
            staticCurrentValue={70}
            showLabel
            labelType="percentage"
            action="runs"
            showLog
            note="With an On click action the whole circle is clickable. Each click runs the action once, for example to open the details of the goal."
        />
    ),
    "Without an action": () => (
        <Demo
            staticCurrentValue={70}
            showLabel
            labelType="percentage"
            showLog
            note="Without an action the circle is only a picture: clicking it does nothing."
        />
    )
};
