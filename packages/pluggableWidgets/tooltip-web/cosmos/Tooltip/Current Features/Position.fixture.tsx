import { Demo } from "../../Demo";
import { tooltipProps } from "../../useTooltip";

export default {
    Top: () => (
        <Demo
            props={tooltipProps({ tooltipPosition: "top" })}
            hint="Top is the default. The tooltip sits above the trigger, with the arrow, if there is one, on its lower edge."
        />
    ),
    Right: () => (
        <Demo props={tooltipProps({ tooltipPosition: "right" })} hint="The tooltip sits to the right of the trigger." />
    ),
    Bottom: () => (
        <Demo props={tooltipProps({ tooltipPosition: "bottom" })} hint="The tooltip sits below the trigger." />
    ),
    Left: () => (
        <Demo props={tooltipProps({ tooltipPosition: "left" })} hint="The tooltip sits to the left of the trigger." />
    ),
    "No room above": () => (
        <Demo
            edge
            props={tooltipProps({ tooltipPosition: "top" })}
            hint="The position is Top, but the trigger is pinned to the top edge of the window, so there is no room above it. The tooltip flips to another side, here the right of the trigger."
        />
    )
};
