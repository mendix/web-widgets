import { Big } from "big.js";
import { Demo } from "../../useSlider";

export default {
    "0 to 100, step 1 (the defaults)": () => (
        <Demo hint="The default range and step. Each arrow key press moves the value by 1." />
    ),
    "0 to 10, step 0.5": () => (
        <Demo
            label="Rating"
            hint="Half steps need one decimal place for the marks and the tooltip."
            overrides={{
                staticMaximumValue: new Big(10),
                stepValue: new Big(0.5),
                decimalPlaces: 1,
                tooltipAlwaysVisible: true
            }}
            attribute={{ value: 6.5 }}
        />
    ),
    "-50 to 50, step 10": () => (
        <Demo
            label="Temperature"
            hint="The range can start below zero."
            overrides={{ staticMinimumValue: new Big(-50), staticMaximumValue: new Big(50), stepValue: new Big(10) }}
            attribute={{ value: -20 }}
        />
    ),
    "0 to 1000, step 100": () => (
        <Demo
            label="Budget"
            hint="A big step makes the handle jump between a few positions."
            overrides={{ staticMaximumValue: new Big(1000), stepValue: new Big(100), noOfMarkers: 5 }}
            attribute={{ value: 300 }}
        />
    )
};
