import { Big } from "big.js";
import { Demo } from "../../useSlider";

export default {
    Editable: () => <Demo hint="Drag the handle or use the keyboard." />,
    "Read-only": () => (
        <Demo
            hint="The attribute can't be edited: the handle can't be dragged or focused."
            attribute={{ readOnly: true }}
        />
    ),
    "Validation message": () => (
        <Demo
            hint="A validation error of the attribute shows under the slider."
            attribute={{ validation: "The quantity must be at least 10." }}
            overrides={{ tooltipAlwaysVisible: true }}
        />
    ),
    "Value loading": () => (
        <Demo hint="While the attribute loads, the slider is shown disabled." attribute={{ loading: true }} />
    ),
    "Value at the end of the range": () => (
        <Demo
            hint="A value at the maximum puts the handle at the end of the track."
            attribute={{ value: 100 }}
            overrides={{ tooltipAlwaysVisible: true, staticMaximumValue: new Big(100) }}
        />
    )
};
