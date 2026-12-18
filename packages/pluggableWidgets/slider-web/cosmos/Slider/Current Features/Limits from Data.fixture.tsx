import { Big } from "big.js";
import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import Slider from "../../../src/Slider";
import { AttributeValue, Field, numberAttribute, useSlider } from "../../useSlider";

function Limits({ source }: { source: "attributes" | "expressions" }): ReactElement {
    const [limits, setLimits] = useState({ min: 0, max: 100, step: 5 });
    const overrides =
        source === "attributes"
            ? {
                  minValueType: "dynamic" as const,
                  maxValueType: "dynamic" as const,
                  stepSizeType: "dynamic" as const,
                  minAttribute: numberAttribute(limits.min),
                  maxAttribute: numberAttribute(limits.max),
                  stepAttribute: numberAttribute(limits.step)
              }
            : {
                  minValueType: "expression" as const,
                  maxValueType: "expression" as const,
                  stepSizeType: "expression" as const,
                  expressionMinimumValue: dynamic.available(new Big(limits.min)),
                  expressionMaximumValue: dynamic.available(new Big(limits.max)),
                  expressionStepSize: dynamic.available(new Big(limits.step))
              };
    const { props, value } = useSlider({ ...overrides, tooltipAlwaysVisible: true }, { value: 50 });
    const field = (key: "min" | "max" | "step", label: string): ReactElement => (
        <label>
            {label}
            <input
                type="number"
                value={limits[key]}
                onChange={event => setLimits({ ...limits, [key]: Number(event.target.value) })}
            />
        </label>
    );
    return (
        <>
            <div className="proto-slider-limits">
                {field("min", source === "attributes" ? "Order.MinQuantity" : "$Order/MinQuantity")}
                {field("max", source === "attributes" ? "Order.MaxQuantity" : "$Order/MaxQuantity")}
                {field("step", source === "attributes" ? "Order.QuantityStep" : "$Order/QuantityStep")}
            </div>
            <Field
                label="Quantity"
                id={props.id}
                hint="Change a number above, as another widget or a microflow would, and the slider follows."
            >
                <Slider {...props} />
            </Field>
            <AttributeValue value={value} />
        </>
    );
}

export default {
    "From attributes": () => <Limits source="attributes" />,
    "From expressions": () => <Limits source="expressions" />
};
