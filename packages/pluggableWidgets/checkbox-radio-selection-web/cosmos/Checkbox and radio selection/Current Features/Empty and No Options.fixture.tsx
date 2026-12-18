import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo } from "../../Demo";

export default {
    "No options": () => (
        <Demo hint="The data source has no objects, so the widget shows its no-options text." setup={{ rows: [] }} />
    ),
    "Custom no-options text": () => (
        <Demo
            hint="The developer writes the text."
            overrides={{ noOptionsText: dynamic.available("Nothing to choose from yet.") }}
            setup={{ rows: [] }}
        />
    ),
    "No options, checkboxes": () => <Demo label="Countries visited" setup={{ multi: true, rows: [] }} />
};
