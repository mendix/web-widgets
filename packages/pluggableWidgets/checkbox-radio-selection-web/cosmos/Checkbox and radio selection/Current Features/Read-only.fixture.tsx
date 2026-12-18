import { Demo } from "../../Demo";

export default {
    "Radio buttons, as text": () => (
        <Demo
            label="Priority"
            hint="Read-only as text shows only the chosen option."
            overrides={{ optionsSourceType: "enumeration", readOnlyStyle: "text" }}
            setup={{ priority: "medium", readOnly: true }}
        />
    ),
    "Radio buttons, bordered": () => (
        <Demo
            label="Priority"
            hint="Read-only bordered shows every option, disabled."
            overrides={{ optionsSourceType: "enumeration", readOnlyStyle: "bordered" }}
            setup={{ priority: "medium", readOnly: true }}
        />
    ),
    "Checkboxes, as text": () => (
        <Demo
            label="Countries visited"
            overrides={{ readOnlyStyle: "text" }}
            setup={{ multi: true, selected: ["BR", "NL"], readOnly: true }}
        />
    ),
    "Checkboxes, bordered": () => (
        <Demo
            label="Countries visited"
            overrides={{ readOnlyStyle: "bordered" }}
            setup={{ multi: true, selected: ["BR", "NL"], readOnly: true }}
        />
    ),
    "Database, never editable": () => (
        <Demo
            hint="A database list can be made read-only without the attribute: editability never."
            overrides={{ source: "database", customEditability: "never", readOnlyStyle: "bordered" }}
            setup={{ selected: ["NL"] }}
        />
    ),
    "Database, editable when the expression is true": () => (
        <Demo
            hint="Editability conditionally, and the expression is true."
            overrides={{ source: "database", customEditability: "conditionally" }}
            setup={{ selected: ["NL"] }}
        />
    ),
    "Database, locked when the expression is false": () => (
        <Demo
            hint="Editability conditionally, and the expression is false."
            overrides={{
                source: "database",
                customEditability: "conditionally",
                customEditabilityExpression: { status: "available", value: false } as never,
                readOnlyStyle: "bordered"
            }}
            setup={{ selected: ["NL"] }}
        />
    )
};
