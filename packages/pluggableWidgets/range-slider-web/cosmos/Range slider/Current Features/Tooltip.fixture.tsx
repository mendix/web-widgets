import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo } from "../../Demo";

export default {
    "While dragging": () => <Demo overrides={{ showTooltip: true }} />,
    "Always visible": () => <Demo overrides={{ showTooltip: true, tooltipAlwaysVisible: true }} />,
    "Custom text, always visible": () => (
        <Demo
            overrides={{
                showTooltip: true,
                tooltipAlwaysVisible: true,
                tooltipTypeLower: "customText",
                tooltipLower: dynamic.available("Lowest price"),
                tooltipTypeUpper: "customText",
                tooltipUpper: dynamic.available("Highest price")
            }}
        />
    ),
    Off: () => <Demo overrides={{ showTooltip: false }} />
};
