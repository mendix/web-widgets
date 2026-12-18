import { Big } from "big.js";
import { Demo } from "../../Demo";

export default {
    "0 to 100, step 1": () => <Demo options={{ lower: 25, upper: 75 }} />,
    "0 to 200, step 10": () => (
        <Demo
            overrides={{
                staticMaximumValue: new Big(200),
                stepValue: new Big(10),
                noOfMarkers: 4
            }}
            options={{ lower: 40, upper: 160 }}
        />
    ),
    "Decimal step, 0 to 5": () => (
        <Demo
            overrides={{
                staticMaximumValue: new Big(5),
                stepValue: new Big(0.5),
                decimalPlaces: 1,
                noOfMarkers: 5
            }}
            options={{ lower: 1, upper: 3.5 }}
        />
    ),
    "Negative values, -50 to 50": () => (
        <Demo
            overrides={{
                staticMinimumValue: new Big(-50),
                staticMaximumValue: new Big(50),
                stepValue: new Big(5),
                noOfMarkers: 4
            }}
            options={{ lower: -20, upper: 30 }}
        />
    )
};
