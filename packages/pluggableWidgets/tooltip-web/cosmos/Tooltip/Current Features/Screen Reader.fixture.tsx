import { Demo, RichContent } from "../../Demo";
import { tooltipProps } from "../../useTooltip";

export default {
    "Text tooltip": () => (
        <Demo
            open={false}
            readout
            props={tooltipProps({ text: "Saves your changes" })}
            hint="The tooltip element is always in the page, hidden while closed, with the role tooltip. The widget adds its id to aria-describedby of the focusable elements in the trigger, so a screen reader reads the text with the button. The box below is read from the page."
        />
    ),
    "Custom content": () => (
        <Demo
            open={false}
            readout
            props={tooltipProps({ renderMethod: "custom", content: <RichContent />, tooltipPosition: "bottom" })}
            hint="The same holds for custom content."
        />
    ),
    "Two focusable elements in the trigger": () => (
        <Demo
            open={false}
            readout
            props={tooltipProps({
                trigger: (
                    <span style={{ display: "inline-flex", gap: 8 }}>
                        <button type="button" className="btn btn-default">
                            Save
                        </button>
                        <button type="button" className="btn btn-default">
                            Save and close
                        </button>
                    </span>
                )
            })}
            hint="Every focusable element in the trigger gets the description."
        />
    ),
    "Empty text": () => (
        <Demo
            open={false}
            readout
            props={tooltipProps({ text: "" })}
            hint="With no text there is no tooltip element and no aria-describedby."
        />
    )
};
