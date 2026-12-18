import { Big } from "big.js";
import { Demo } from "../../Demo";

export default {
    "No markers": () => <Demo overrides={{ noOfMarkers: 0 }} />,
    "Ends only (1)": () => <Demo overrides={{ noOfMarkers: 1 }} />,
    "Five markers (4)": () => <Demo overrides={{ noOfMarkers: 4 }} />,
    "Ten markers, decimals": () => (
        <Demo
            overrides={{
                staticMaximumValue: new Big(1),
                stepValue: new Big(0.05),
                noOfMarkers: 10,
                decimalPlaces: 1
            }}
            options={{ lower: 0.2, upper: 0.7 }}
        />
    )
};
