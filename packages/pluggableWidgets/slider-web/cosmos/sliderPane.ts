import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/Slider.editorConfig";
import sliderXml from "../src/Slider.xml?raw";
import type { SliderContainerProps, SliderPreviewProps } from "../typings/SliderProps";

const definition = parseWidgetXml(sliderXml);

// What Studio Pro would show for the fixtures' data.
const summaries = {
    valueAttribute: "Order.Quantity (Integer)",
    minAttribute: "Order.MinQuantity (Integer)",
    maxAttribute: "Order.MaxQuantity (Integer)",
    stepAttribute: "Order.QuantityStep (Integer)",
    expressionMinimumValue: "$Order/MinQuantity",
    expressionMaximumValue: "$Order/MaxQuantity",
    expressionStepSize: "$Order/QuantityStep",
    onChange: "Call a nanoflow: ACT_QuantityChanged"
};

export const sliderPaneTitle = "Edit Slider 'slider1'";

/** The settings the pane edits as numbers, which the widget takes as Big. */
export const decimalSettings = ["staticMinimumValue", "staticMaximumValue", "stepValue"];

/**
 * The Slider's Studio Pro tabs with the values of these props. The tabs, groups and properties come from Slider.xml,
 * and Slider.editorConfig hides and checks them, so the pane follows the code as Studio Pro does.
 */
export function sliderTabs(
    props: SliderContainerProps,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<SliderPreviewProps>(definition, props as unknown as Record<string, unknown>, {
        summaries,
        onChange,
        // Studio Pro on the desktop shows every option; "Enable advanced options" only exists in the web editor.
        editor: { getProperties: (values, properties) => getProperties(values, properties, "desktop"), check },
        editorValues: {
            valueAttribute: "Order.Quantity",
            minAttribute: props.minAttribute ? "Order.MinQuantity" : "",
            maxAttribute: props.maxAttribute ? "Order.MaxQuantity" : "",
            stepAttribute: props.stepAttribute ? "Order.QuantityStep" : "",
            expressionMinimumValue: props.expressionMinimumValue ? "$Order/MinQuantity" : "",
            expressionMaximumValue: props.expressionMaximumValue ? "$Order/MaxQuantity" : "",
            expressionStepSize: props.expressionStepSize ? "$Order/QuantityStep" : "",
            tooltip: props.tooltip?.value ?? "",
            onChange: props.onChange ? {} : null
        }
    }).filter(tab => tab.groups.length > 0);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && property.key === "tooltip") {
                    return {
                        ...property,
                        staticText: undefined,
                        value: props.tooltip?.value ?? "",
                        onChange: next => onChange("tooltip", String(next))
                    };
                }
                return property;
            })
        }))
    }));
}
