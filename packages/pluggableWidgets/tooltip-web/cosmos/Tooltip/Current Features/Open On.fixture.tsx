import { Demo } from "../../Demo";
import { tooltipProps } from "../../useTooltip";

export default {
    "Hover and focus (default)": () => (
        <Demo
            props={tooltipProps({ openOn: "hoverFocus" })}
            hint="Opens when the pointer is over the trigger and when the trigger gets keyboard focus, so keyboard users see it too. It closes when the pointer or the focus leaves, and on Escape."
        />
    ),
    Hover: () => (
        <Demo
            props={tooltipProps({ openOn: "hover" })}
            hint="Opens when the pointer is over the trigger and closes when it leaves. Keyboard focus does not open it, so use it only when the content is not needed to use the page."
        />
    ),
    Click: () => (
        <Demo
            props={tooltipProps({ openOn: "click" })}
            hint="Opens on a click, Enter or Space on the trigger, and the same again closes it. Clicking elsewhere or pressing Escape closes it too."
        />
    )
};
