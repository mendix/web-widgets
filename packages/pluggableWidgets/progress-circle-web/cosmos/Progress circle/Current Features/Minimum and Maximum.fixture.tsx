import { Demo } from "../../Demo";

export default {
    "0 to 100": () => (
        <Demo
            staticCurrentValue={50}
            showLabel
            labelType="percentage"
            note="The default range. The percentage is the share of the range that is filled."
        />
    ),
    "A range from 20 to 80": () => (
        <Demo
            staticCurrentValue={35}
            staticMinValue={20}
            staticMaxValue={80}
            showLabel
            labelType="percentage"
            note="The ring counts from the minimum: 35 is a quarter of the way from 20 to 80, not 35 percent."
        />
    ),
    "A negative range": () => (
        <Demo
            staticCurrentValue={0}
            staticMinValue={-50}
            staticMaxValue={50}
            showLabel
            labelType="percentage"
            note="A range can start below zero: 0 is the middle of -50 to 50."
        />
    ),
    "At the minimum": () => (
        <Demo staticCurrentValue={0} showLabel labelType="percentage" note="At the minimum the ring is empty." />
    ),
    "At the maximum": () => (
        <Demo staticCurrentValue={100} showLabel labelType="percentage" note="At the maximum the ring is full." />
    )
};
