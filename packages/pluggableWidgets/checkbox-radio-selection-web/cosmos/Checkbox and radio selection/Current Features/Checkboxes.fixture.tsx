import { countries } from "../../data";
import { Demo } from "../../Demo";

export default {
    "Nothing ticked": () => (
        <Demo
            hint="A reference set shows one checkbox per object, and each is ticked on its own."
            setup={{ multi: true }}
        />
    ),
    "Some ticked": () => <Demo label="Countries visited" setup={{ multi: true, selected: ["BR", "NL"] }} />,
    "All ticked": () => (
        <Demo label="Countries visited" setup={{ multi: true, selected: countries.map(country => country.code) }} />
    ),
    "From a database list": () => (
        <Demo
            label="Countries visited"
            hint="A database list with a multiple selection. Ticking an option updates the selection. This version of the widget does not show options that were already selected when the page loaded."
            overrides={{ source: "database" }}
            setup={{ multi: true }}
        />
    )
};
