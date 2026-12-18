import { Big } from "big.js";
import { Demo } from "../../useSlider";

export default {
    "No markers": () => <Demo hint="Number of markers is 0." overrides={{ noOfMarkers: 0 }} />,
    "Two markers (the default)": () => <Demo hint="The ends of the track." />,
    "Five markers": () => (
        <Demo hint="Evenly spaced between the ends." overrides={{ noOfMarkers: 5, tooltipAlwaysVisible: true }} />
    ),
    "Markers with decimals": () => (
        <Demo
            label="Price (€)"
            hint="Decimal places write the marks as 0.0, 2.5, 5.0 and so on."
            overrides={{
                staticMaximumValue: new Big(10),
                stepValue: new Big(0.5),
                noOfMarkers: 4,
                decimalPlaces: 1
            }}
            attribute={{ value: 2.5 }}
        />
    )
};
