import { Big } from "big.js";
import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import Slider from "../../src/Slider";
import type { SliderContainerProps } from "../../typings/SliderProps";
import { decimalSettings, sliderPaneTitle, sliderTabs } from "../sliderPane";
import { AttributeValue, ChangeLog, Field, numberAttribute, useSlider } from "../useSlider";

type Settings = Partial<SliderContainerProps>;

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({ tooltipAlwaysVisible: true });
    const [applied, setApplied] = useState(settings);
    const extras = {
        minAttribute: numberAttribute(0),
        maxAttribute: numberAttribute(100),
        stepAttribute: numberAttribute(1),
        expressionMinimumValue: dynamic.available(new Big(0)),
        expressionMaximumValue: dynamic.available(new Big(100)),
        expressionStepSize: dynamic.available(new Big(1))
    };
    const { props, value, log } = useSlider({ ...extras, ...applied });
    const tabs = sliderTabs({ ...props, ...settings }, (key, next) => {
        const converted = decimalSettings.includes(key)
            ? new Big(next as number)
            : key === "tooltip"
              ? dynamic.available(String(next))
              : next;
        const following = { ...settings, [key]: converted };
        setSettings(following);
        if (errorsIn(sliderTabs({ ...props, ...following })).length === 0) {
            setApplied(following);
        }
    });
    return (
        <StudioPro title={sliderPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Slider is for.</strong> It lets a person pick a number by dragging a handle along a
                track, instead of typing it. A Mendix developer binds it to a numeric attribute (Integer, Long or
                Decimal), sets the smallest and largest value and the step, and can add a tooltip with the current
                value, marks along the track and a vertical layout. It suits values where the rough amount matters more
                than the exact one, like a quantity or a budget. For an exact number, a text box is better.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Field
                label="Quantity"
                id={props.id}
                vertical={props.orientation === "vertical"}
                height={props.orientation === "vertical" ? 260 : undefined}
                hint="Bound to the Quantity of the order. Drag the handle, click the track, or use the arrow keys."
            >
                <Slider key={JSON.stringify(applied)} {...props} />
            </Field>
            <AttributeValue value={value} />
            {props.onChange && <ChangeLog log={log} />}
        </StudioPro>
    );
}
