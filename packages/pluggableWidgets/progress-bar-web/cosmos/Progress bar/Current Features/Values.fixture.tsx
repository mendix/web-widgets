import { Demo } from "../../Demo";

export default {
    "Typed in": () => (
        <Demo
            showLabel
            labelType="percentage"
            values={{ current: 40, min: 0, max: 100 }}
            hint="The developer types the current, smallest and largest value into the widget. 40 of 0 to 100 fills 40% of the bar."
        />
    ),
    "From an attribute": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            values={{ current: 72, min: 0, max: 100 }}
            hint="The three values come from attributes of the object, such as Task.Progress. The bar follows the attribute."
        />
    ),
    "From an expression": () => (
        <Demo
            type="expression"
            showLabel
            labelType="percentage"
            values={{ current: 18, min: 0, max: 24 }}
            hint="The values come from expressions, for example $Task/DoneCount, so they can be calculated. 18 of 0 to 24 fills 75%."
        />
    ),
    "Custom range": () => (
        <Demo
            showLabel
            labelType="percentage"
            values={{ current: 60, min: 20, max: 80 }}
            hint="The range does not have to start at zero. 60 within 20 to 80 is two thirds of the way, so the bar fills 67%."
        />
    ),
    "Negative range": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            values={{ current: 0, min: -50, max: 50 }}
            hint="The range can include negative numbers. 0 within -50 to 50 is the middle, so the bar fills 50%."
        />
    ),
    "Decimal numbers": () => (
        <Demo
            type="dynamic"
            showLabel
            labelType="percentage"
            values={{ current: 2.5, min: 0, max: 5 }}
            hint="Attributes and expressions can hold decimals. 2.5 of 0 to 5 fills 50%. Typed-in values are whole numbers."
        />
    )
};
