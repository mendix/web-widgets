import { Demo } from "../../Demo";

export default {
    "Not allowed": () => (
        <Demo
            staticCurrentValue={130}
            showLabel
            labelType="percentage"
            note="By default a value above the maximum is an error: the widget shows an alert under the ring."
        />
    ),
    Allowed: () => (
        <Demo
            staticCurrentValue={130}
            allowValueAboveMax
            showLabel
            labelType="percentage"
            note="With 'Allow values above maximum' the ring stays full and the percentage label shows the real share: 130 of 100 is 130 percent."
        />
    )
};
