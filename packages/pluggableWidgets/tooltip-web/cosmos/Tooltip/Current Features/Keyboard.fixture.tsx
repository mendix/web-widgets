import { Demo, RichContent } from "../../Demo";
import { tooltipProps } from "../../useTooltip";

export default {
    "Hover and focus": () => (
        <Demo
            open={false}
            readout
            props={tooltipProps({ openOn: "hoverFocus" })}
            hint="Press Tab until the button has focus: the tooltip opens. Tab again to leave: it closes. Escape closes it while the focus stays on the button."
        />
    ),
    Click: () => (
        <Demo
            open={false}
            readout
            props={tooltipProps({ openOn: "click" })}
            hint="Tab to the button and press Enter or Space: the tooltip opens, and the same key closes it. Escape closes it too."
        />
    ),
    "Button inside the tooltip": () => (
        <Demo
            open={false}
            readout
            props={tooltipProps({ renderMethod: "custom", content: <RichContent />, tooltipPosition: "bottom" })}
            hint="Tab to the trigger to open the tooltip. Tab once more and the focus moves to the button inside it, and the tooltip stays open. Tab again and it closes."
        />
    )
};
