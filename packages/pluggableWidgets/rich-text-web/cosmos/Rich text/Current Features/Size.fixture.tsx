import { Demo } from "../../Demo";

export default {
    "Fixed height": () => <Demo overrides={{ heightUnit: "pixels", height: 180, minHeightUnit: "none" }} />,
    "Height from the width": () => (
        <Demo overrides={{ heightUnit: "percentageOfWidth", height: 40, minHeightUnit: "none" }} />
    ),
    "Grows to a maximum, then scrolls": () => (
        <Demo
            html={"<p>Type more lines to see the editor grow, then scroll.</p>".repeat(12)}
            overrides={{
                heightUnit: "percentageOfWidth",
                minHeightUnit: "pixels",
                minHeight: 120,
                maxHeightUnit: "pixels",
                maxHeight: 240,
                OverflowY: "auto"
            }}
        />
    ),
    "Width in pixels": () => <Demo overrides={{ widthUnit: "pixels", width: 420 }} />
};
