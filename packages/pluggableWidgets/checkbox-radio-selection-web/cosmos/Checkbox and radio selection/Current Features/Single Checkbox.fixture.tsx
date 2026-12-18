import { Demo } from "../../Demo";

const boolean = { optionsSourceType: "boolean" } as const;

export default {
    Unchecked: () => (
        <Demo
            label="Terms"
            hint="A Boolean shows one checkbox, and the caption is the label of the true value."
            overrides={{ ...boolean, controlType: "checkbox" }}
            setup={{ accepted: false }}
        />
    ),
    Checked: () => (
        <Demo label="Terms" overrides={{ ...boolean, controlType: "checkbox" }} setup={{ accepted: true }} />
    ),
    "As radio buttons": () => (
        <Demo
            label="Terms"
            hint="The control type setting shows the same Boolean as two radio buttons."
            overrides={{ ...boolean, controlType: "radio" }}
            setup={{ accepted: true }}
        />
    )
};
