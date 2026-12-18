import { Demo, InfoIcon } from "../../Demo";
import { tooltipProps } from "../../useTooltip";

export default {
    Button: () => (
        <Demo
            props={tooltipProps({ text: "Saves your changes" })}
            hint="The trigger is any widget the developer places in the trigger area, here a button."
        />
    ),
    "Info icon": () => (
        <Demo
            props={tooltipProps({
                text: "The date the customer asked for, not the date it ships.",
                trigger: <InfoIcon label="More about the delivery date" />,
                tooltipPosition: "right"
            })}
            hint="A small icon next to a label is the usual trigger for help text."
        />
    ),
    "Text link": () => (
        <Demo
            props={tooltipProps({
                text: "Opens the terms in a new tab",
                trigger: (
                    <a href="#terms" onClick={event => event.preventDefault()}>
                        Terms and conditions
                    </a>
                )
            })}
            hint="A link works as a trigger, and it can be focused with the keyboard."
        />
    ),
    "Input field, open on click": () => (
        <Demo
            props={tooltipProps({
                text: "Use the format name@company.com",
                openOn: "click",
                trigger: <input type="text" className="form-control" placeholder="E-mail address" aria-label="E-mail" />
            })}
            hint="A click in a text box opens the tooltip but never closes it, so moving the cursor while typing does not hide it. Clicking outside closes it."
        />
    )
};
