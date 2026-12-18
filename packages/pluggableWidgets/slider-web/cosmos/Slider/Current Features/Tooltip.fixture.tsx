import { Big } from "big.js";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo } from "../../useSlider";

export default {
    "Current value, while dragging": () => (
        <Demo hint="The default: the tooltip shows the value above the handle while it is dragged." />
    ),
    "Always visible": () => (
        <Demo hint="The tooltip stays above the handle." overrides={{ tooltipAlwaysVisible: true }} />
    ),
    "Custom text": () => (
        <Demo
            hint="A text template replaces the value."
            overrides={{
                tooltipType: "customText",
                tooltip: dynamic.available("Pick the number of items"),
                tooltipAlwaysVisible: true
            }}
        />
    ),
    "With decimals": () => (
        <Demo
            label="Weight (kg)"
            hint="Decimal places also set how the tooltip and the marks are written."
            overrides={{
                staticMaximumValue: new Big(5),
                stepValue: new Big(0.25),
                decimalPlaces: 2,
                tooltipAlwaysVisible: true
            }}
            attribute={{ value: 2.25 }}
        />
    ),
    "No tooltip": () => <Demo hint="Show tooltip is off." overrides={{ showTooltip: false }} />
};
