import { ReactElement } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { ComboboxContainerProps } from "../../../typings/ComboboxProps";
import { Country } from "../../countries";
import { Field } from "../../Field";
import { ComboboxSetup, useCombobox } from "../../useCombobox";

function Empty({
    hint,
    overrides = {},
    setup = {}
}: {
    hint: string;
    overrides?: Partial<ComboboxContainerProps>;
    setup?: ComboboxSetup;
}): ReactElement {
    const props = useCombobox({ lazyLoading: false, ...overrides }, setup);
    return <Field label="Country" hint={hint} props={props} />;
}

const noCountries: Country[] = [];

export default {
    Clearable: () => <Empty hint="A clear button appears next to the chosen value." setup={{ selected: ["NL"] }} />,
    "Not clearable": () => (
        <Empty
            hint="Once a value is chosen the person can only change it, not remove it."
            overrides={{ clearable: false }}
            setup={{ selected: ["NL"] }}
        />
    ),
    "Empty option text": () => (
        <Empty
            hint="The text shown while nothing is chosen."
            overrides={{ emptyOptionText: dynamic.available("Pick where the task takes place") }}
        />
    ),
    "No options text": () => (
        <Empty
            hint="Open the menu: the data source has no countries, so the widget says so."
            overrides={{ noOptionsText: dynamic.available("There are no countries yet") }}
            setup={{ rows: noCountries }}
        />
    ),
    "No match for the search": () => (
        <Empty
            hint="Type 'zzz': nothing matches, so the widget shows its no options text."
            overrides={{ noOptionsText: dynamic.available("No country matches your search") }}
        />
    )
};
