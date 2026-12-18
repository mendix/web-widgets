import { ReactElement } from "react";
import type { ComboboxContainerProps } from "../../../typings/ComboboxProps";
import { Field } from "../../Field";
import { useCombobox } from "../../useCombobox";

function Search({ hint, overrides }: { hint: string; overrides: Partial<ComboboxContainerProps> }): ReactElement {
    const props = useCombobox({ lazyLoading: false, ...overrides });
    return <Field label="Country" hint={hint} props={props} />;
}

export default {
    "Contains (fuzzy)": () => (
        <Search hint="Type 'jpn' and Japan is found: letters only need to appear in order." overrides={{}} />
    ),
    "Contains (exact)": () => (
        <Search
            hint="Type 'an' to find every country with those two letters together, such as Japan and Canada."
            overrides={{ filterType: "containsExact" }}
        />
    ),
    "Starts with": () => (
        <Search
            hint="Type 'n' and only the countries that begin with N are left."
            overrides={{ filterType: "startsWith" }}
        />
    ),
    "No search": () => (
        <Search hint="Search is off: the field is a plain list to pick from." overrides={{ filterType: "none" }} />
    ),
    "Lazy loading": () => (
        <Search
            hint="Each search asks the data source for matching items, so a long list is never loaded in full."
            overrides={{ source: "database", lazyLoading: true }}
        />
    )
};
