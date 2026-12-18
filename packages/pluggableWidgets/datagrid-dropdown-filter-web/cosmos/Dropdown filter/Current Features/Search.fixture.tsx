import { ReactElement } from "react";
import type { DatagridDropdownFilterContainerProps } from "../../../typings/DatagridDropdownFilterProps";
import { dropdownFilterProps, EmployeeGrid } from "../../useDropdownFilter";

function Search({
    hint,
    search,
    overrides = {}
}: {
    hint: string;
    search?: string;
    overrides?: Partial<DatagridDropdownFilterContainerProps>;
}): ReactElement {
    return (
        <>
            <p className="proto-idea">
                <strong>Search.</strong> {hint}
            </p>
            <EmployeeGrid filter={dropdownFilterProps({ filterable: true, ...overrides })} open search={search} />
        </>
    );
}

export default {
    "Search input": () => <Search hint="With Filterable on, the menu has a search input above the options." />,
    "Typed search": () => <Search hint="Typing narrows the list to the options that contain the text." search="en" />,
    "No match": () => <Search hint="When nothing matches, the menu has no options to pick." search="zzz" />,
    "Multiple, searched": () => (
        <Search
            hint="Search works with multiple selection too."
            search="s"
            overrides={{ multiSelect: true, selectedItemsStyle: "boxes" }}
        />
    )
};
