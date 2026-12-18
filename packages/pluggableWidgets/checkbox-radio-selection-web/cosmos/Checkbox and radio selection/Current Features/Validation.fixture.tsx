import { Demo } from "../../Demo";

export default {
    "Radio buttons": () => (
        <Demo
            label="Priority"
            overrides={{ optionsSourceType: "enumeration" }}
            setup={{ validation: "Choose a priority." }}
        />
    ),
    "Single checkbox": () => (
        <Demo
            label="Terms"
            overrides={{ optionsSourceType: "boolean", controlType: "checkbox" }}
            setup={{ accepted: false, validation: "Accept the terms to go on." }}
        />
    ),
    Checkboxes: () => (
        <Demo
            label="Countries visited"
            setup={{ multi: true, selected: [], validation: "Pick at least one country." }}
        />
    )
};
