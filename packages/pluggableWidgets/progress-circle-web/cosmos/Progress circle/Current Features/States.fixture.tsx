import { Demo } from "../../Demo";
import { numberAttribute } from "../../useProgressCircle";

export default {
    "Value loading": () => (
        <Demo
            type="dynamic"
            dynamicCurrentValue={numberAttribute(undefined, "loading")}
            dynamicMinValue={numberAttribute(0)}
            dynamicMaxValue={numberAttribute(100)}
            showLabel
            labelType="percentage"
            note="The widget has no loading state of its own. Until the attribute has a value, the ring is empty."
        />
    ),
    "Value unavailable": () => (
        <Demo
            type="dynamic"
            dynamicCurrentValue={numberAttribute(undefined, "unavailable")}
            dynamicMinValue={numberAttribute(0)}
            dynamicMaxValue={numberAttribute(100)}
            showLabel
            labelType="percentage"
            note="When the attribute is not available, the ring is empty as well."
        />
    ),
    "No attribute chosen": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            note="Without a current value attribute the widget uses 0, and the default minimum 0 and maximum 100."
        />
    )
};
