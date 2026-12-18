import { ReactElement, useMemo } from "react";
import { FilterGrid, textFilter, TextFilterSettings } from "../../useTextFilter";

function Variant({ note, settings }: { note: string; settings: TextFilterSettings }): ReactElement {
    const filter = useMemo(() => textFilter({ delay: 100, ...settings }), [settings]);
    return (
        <>
            <p className="proto-idea">{note}</p>
            <FilterGrid key={JSON.stringify(settings)} filter={filter} />
        </>
    );
}

const placeholder: TextFilterSettings = { placeholder: "Search by name" };
const defaultValue: TextFilterSettings = { defaultValue: "Ana" };
const both: TextFilterSettings = { placeholder: "Search by name", defaultValue: "Ana", defaultFilter: "startsWith" };

export default {
    "No placeholder": () => (
        <Variant note="Without a placeholder the field is empty until the user types." settings={{}} />
    ),
    Placeholder: () => (
        <Variant
            note="The placeholder tells the user what to type. It shows while the field is empty."
            settings={placeholder}
        />
    ),
    "Default value": () => (
        <Variant
            note="The filter starts with a value, so the list opens already narrowed. The user can change or clear it."
            settings={defaultValue}
        />
    ),
    "Default value and placeholder": () => (
        <Variant note="Clear the default value and the placeholder shows." settings={both} />
    )
};
