import { Demo } from "../../Demo";

export default {
    "No class": () => (
        <Demo
            legend="Address"
            hint="Atlas gives a fieldset no border and no padding, so the group looks like a section of the page."
        />
    ),
    Well: () => (
        <Demo
            legend="Address"
            className="well"
            hint="The Atlas class well, set in the Class property, puts the group in a shaded box."
        />
    ),
    Spacing: () => (
        <Demo
            legend="Address"
            className="spacing-outer-top-large"
            hint="The Atlas class spacing-outer-top-large adds 24 px of space above the group."
        />
    ),
    Style: () => (
        <Demo
            legend="Address"
            style={{ border: "2px dashed #7a7f8e", padding: 16 }}
            hint="The Style property is applied to the fieldset itself, here a dashed border with padding."
        />
    ),
    "Class and style": () => (
        <Demo
            legend="Address"
            className="well"
            style={{ borderLeft: "4px solid #252543" }}
            hint="Class and style work together."
        />
    )
};
