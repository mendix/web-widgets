import { Demo } from "../../Demo";
import { numberAttribute, numberExpression } from "../../useProgressCircle";

export default {
    Static: () => (
        <Demo
            type="static"
            staticCurrentValue={40}
            showLabel
            labelType="percentage"
            note="The developer types the numbers in the widget's properties: here 40 of 0 to 100. They are fixed for the life of the page."
        />
    ),
    Attribute: () => (
        <Demo
            type="dynamic"
            dynamicCurrentValue={numberAttribute(20)}
            dynamicMinValue={numberAttribute(0)}
            dynamicMaxValue={numberAttribute(80)}
            showLabel
            labelType="percentage"
            note="The current value, the minimum and the maximum come from attributes of the page's object: here 20 of 0 to 80."
        />
    ),
    Expression: () => (
        <Demo
            type="expression"
            expressionCurrentValue={numberExpression(90)}
            expressionMinValue={numberExpression(0)}
            expressionMaxValue={numberExpression(120)}
            showLabel
            labelType="percentage"
            note="Each value is an expression, for example a count divided by a target: here 90 of 0 to 120."
        />
    )
};
