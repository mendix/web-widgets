import { Demo } from "../../Demo";

export default {
    Enumeration: () => (
        <Demo
            label="Priority"
            hint="The values of an enumeration attribute."
            overrides={{ optionsSourceType: "enumeration" }}
            setup={{ priority: "high" }}
        />
    ),
    Boolean: () => (
        <Demo
            label="Terms"
            hint="A Boolean attribute."
            overrides={{ optionsSourceType: "boolean", controlType: "checkbox" }}
            setup={{ accepted: true }}
        />
    ),
    Reference: () => <Demo hint="The objects a reference can point to." setup={{ selected: ["JP"] }} />,
    "Reference set": () => (
        <Demo
            label="Countries visited"
            hint="The objects a reference set can hold."
            setup={{ multi: true, selected: ["JP", "KE"] }}
        />
    ),
    "Database, single": () => (
        <Demo
            hint="A list from the database, with a single selection stored in an attribute."
            overrides={{ source: "database" }}
            setup={{ selected: ["DE"] }}
        />
    ),
    "Database, multiple": () => (
        <Demo
            label="Countries visited"
            hint="A list from the database, with a multiple selection. The widget does not show options that were already selected when the page loaded."
            overrides={{ source: "database" }}
            setup={{ multi: true }}
        />
    ),
    "Static values": () => (
        <Demo
            label="Language"
            hint="Fixed values the developer types in, each with a caption."
            overrides={{ source: "static" }}
            setup={{ language: "nl" }}
        />
    )
};
