import { Demo } from "../../Demo";

const values = { current: 65, min: 0, max: 100 };

export default {
    "No label": () => (
        <Demo values={values} hint="By default the bar has no label. Only the filled part shows the share." />
    ),
    "Text label": () => (
        <Demo
            showLabel
            labelType="text"
            labelText="Uploading 13 of 20 files"
            values={values}
            hint="A text label comes from a text template, so it can hold attribute values. It is written inside the filled part of the bar."
        />
    ),
    "Percentage label": () => (
        <Demo
            showLabel
            labelType="percentage"
            values={values}
            hint="A percentage label is worked out by the widget from the three values."
        />
    ),
    "Custom label": () => (
        <Demo
            showLabel
            labelType="custom"
            customLabel={
                <span>
                    <strong>13</strong> of 20 files
                </span>
            }
            values={values}
            hint="A custom label takes any widgets, so the developer designs it. Here it is a bold number and a short text."
        />
    )
};
