import { Demo, RichContent } from "../../Demo";
import { tooltipProps } from "../../useTooltip";

export default {
    Text: () => (
        <Demo
            props={tooltipProps({ text: "Saves your changes" })}
            hint="Render method Text: the tooltip shows a text from a text template, so it can hold attribute values."
        />
    ),
    "Custom content": () => (
        <Demo
            props={tooltipProps({ renderMethod: "custom", content: <RichContent />, tooltipPosition: "bottom" })}
            hint="Render method Custom: the tooltip shows the widgets the developer places in it, such as headings, text and buttons. This one has a button."
        />
    ),
    "Long text": () => (
        <Demo
            props={tooltipProps({
                text: "Saving stores the order and sends the confirmation e-mail to the customer. You can still change the address afterwards.",
                tooltipPosition: "bottom"
            })}
            hint="The widget sets no maximum width, so the tooltip grows with its text and only wraps at the edge of the window. For long help, use custom content with a width of your own."
        />
    ),
    "Empty text": () => (
        <Demo
            props={tooltipProps({ text: "" })}
            hint="With no text there is nothing to show, so the widget renders no tooltip at all. Hover or focus the button to check."
        />
    ),
    "Text still loading": () => (
        <Demo
            props={tooltipProps({ textStatus: "loading" })}
            hint="While the text template is still loading, the tooltip has no text yet, so none is rendered."
        />
    )
};
