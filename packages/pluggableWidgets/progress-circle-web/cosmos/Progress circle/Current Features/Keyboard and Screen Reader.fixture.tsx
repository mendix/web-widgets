import { Demo } from "../../Demo";

export default {
    "Circle with an action": () => (
        <Demo
            staticCurrentValue={70}
            showLabel
            labelType="percentage"
            action="runs"
            showLog
            note="The circle is not a button: it has no tab stop, so the Tab key skips it and Enter does nothing. The On click action only works with a pointer."
        />
    ),
    "Label and attributes": () => (
        <Demo
            staticCurrentValue={70}
            showLabel
            labelType="percentage"
            note="The widget adds no role, no aria attributes and no tabindex. The ring is a picture, and only the label text is in the page."
        />
    )
};
