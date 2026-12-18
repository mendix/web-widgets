import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo } from "../../Demo";

export default {
    "No label": () => (
        <Demo staticCurrentValue={60} note="Without a label the ring stands alone, and the middle stays empty." />
    ),
    Text: () => (
        <Demo
            staticCurrentValue={60}
            showLabel
            labelType="text"
            labelText={dynamic.available("Step 3 of 5")}
            note="The label text is a text template that the developer fills in."
        />
    ),
    Percentage: () => (
        <Demo
            staticCurrentValue={60}
            showLabel
            labelType="percentage"
            note="The percentage label is worked out by the widget from the current value, the minimum and the maximum."
        />
    ),
    "Custom label": () => (
        <Demo
            staticCurrentValue={60}
            showLabel
            labelType="custom"
            customLabel={
                <span className="proto-circle-custom">
                    <strong>3</strong> of 5
                </span>
            }
            note="The developer puts any widgets in the middle: here a number with a short text."
        />
    )
};
