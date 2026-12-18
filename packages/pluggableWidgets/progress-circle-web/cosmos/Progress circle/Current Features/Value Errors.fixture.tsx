import { Demo } from "../../Demo";

export default {
    "Value below the minimum": () => (
        <Demo
            staticCurrentValue={10}
            staticMinValue={20}
            staticMaxValue={80}
            showLabel
            labelType="percentage"
            note="A current value under the minimum shows an alert."
        />
    ),
    "Maximum below the minimum": () => (
        <Demo
            staticCurrentValue={50}
            staticMinValue={80}
            staticMaxValue={20}
            showLabel
            labelType="percentage"
            note="A maximum under the minimum shows an alert."
        />
    )
};
