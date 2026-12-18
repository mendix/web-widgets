import { Demo } from "../../Demo";

const custom = { optionsSourceCustomContentType: "yes" } as const;

export default {
    Reference: () => (
        <Demo
            hint="The developer designs the content of each option with widgets, and the widget shows it next to the radio button."
            overrides={custom}
            setup={{ selected: ["NL"] }}
        />
    ),
    "Reference set": () => (
        <Demo label="Countries visited" overrides={custom} setup={{ multi: true, selected: ["BR"] }} />
    ),
    "Database list": () => (
        <Demo label="Countries visited" overrides={{ ...custom, source: "database" }} setup={{ multi: true }} />
    ),
    "Static values": () => (
        <Demo
            label="Language"
            hint="Each static value has its own content."
            overrides={{ ...custom, source: "static" }}
            setup={{ language: "en" }}
        />
    )
};
