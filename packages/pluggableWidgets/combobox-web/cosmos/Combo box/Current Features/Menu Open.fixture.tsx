import { ValueStatus } from "mendix";
import { ReactElement } from "react";
import type { ComboboxContainerProps } from "../../../typings/ComboboxProps";
import { Country } from "../../countries";
import { Field } from "../../Field";
import { ComboboxSetup, useCombobox } from "../../useCombobox";

const trio = ["NL", "BR", "JP"];
const noCountries: Country[] = [];

/** The widget with its menu open on load, so the page shows what a person sees after opening it. */
function Open({
    hint,
    overrides = {},
    setup = {},
    search,
    label = "Country"
}: {
    hint: string;
    overrides?: Partial<ComboboxContainerProps>;
    setup?: ComboboxSetup;
    search?: string;
    label?: string;
}): ReactElement {
    const props = useCombobox({ lazyLoading: false, ...overrides }, setup);
    return <Field label={label} hint={hint} props={props} open search={search} />;
}

export default {
    "Single selection": () => (
        <Open
            hint="The chosen country is marked in the list. A long list scrolls inside the menu."
            setup={{ selected: ["NL"] }}
        />
    ),
    "Multiple selection, as text": () => (
        <Open
            hint="Each option has a checkbox, and the chosen values are listed in the field."
            setup={{ multi: true, selected: trio }}
        />
    ),
    "Multiple selection, as boxes": () => (
        <Open
            hint="The chosen values are boxes in the field, each with its own remove button."
            overrides={{ selectedItemsStyle: "boxes" }}
            setup={{ multi: true, selected: trio }}
        />
    ),
    "Select all and clear": () => (
        <Open
            hint="The Select all control sits above the options, and the clear button at the end of the field."
            overrides={{ selectAllButton: true, selectedItemsStyle: "boxes" }}
            setup={{ multi: true, selected: trio }}
        />
    ),
    "Click an option to choose it": () => (
        <Open
            hint="With this selection method the options have no checkboxes: a click chooses one, and the chosen ones leave the list."
            overrides={{ selectionMethod: "rowclick" }}
            setup={{ multi: true, selected: trio }}
        />
    ),
    "Search with results": () => (
        <Open
            hint="The text 'n' is typed into the search with 'Starts-with' filtering: three countries are left."
            overrides={{ filterType: "startsWith" }}
            setup={{ multi: true, selected: ["NL"] }}
            search="n"
        />
    ),
    "Search without results": () => (
        <Open
            hint="Nothing matches 'zzz', so the menu shows the no options text."
            setup={{ selected: ["NL"] }}
            search="zzz"
        />
    ),
    "No options at all": () => (
        <Open
            hint="The data source has no countries, so the menu shows the no options text."
            setup={{ rows: noCountries }}
        />
    ),
    "Custom content": () => (
        <Open
            hint="Each option shows the content the developer designed."
            overrides={{ optionsSourceAssociationCustomContentType: "yes" }}
            setup={{ multi: true, selected: trio }}
        />
    ),
    Footer: () => (
        <Open
            hint="The footer content sits under the options."
            overrides={{ showFooter: true }}
            setup={{ selected: ["NL"] }}
        />
    ),
    Enumeration: () => (
        <Open
            label="Priority"
            hint="The options of an enumeration, with their captions."
            overrides={{ optionsSourceType: "enumeration" }}
            setup={{ priority: "high" }}
        />
    ),
    "Static values": () => (
        <Open
            label="Language"
            hint="The fixed values the developer listed."
            overrides={{ source: "static" }}
            setup={{ language: "nl" }}
        />
    ),
    Loading: () => (
        <Open
            hint="The data source is loading, so the menu shows the loader."
            overrides={{ source: "database", lazyLoading: true, loadingType: "spinner" }}
            setup={{ status: ValueStatus.Loading }}
        />
    )
};
