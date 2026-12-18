import { ReactElement } from "react";
import type { DatagridDropdownFilterContainerProps } from "../../../typings/DatagridDropdownFilterProps";
import { dropdownFilterProps, EmployeeGrid } from "../../useDropdownFilter";

function Multiple({
    hint,
    overrides = {},
    choose
}: {
    hint: string;
    overrides?: Partial<DatagridDropdownFilterContainerProps>;
    choose?: string[];
}): ReactElement {
    return (
        <>
            <p className="proto-idea">
                <strong>Multiple selection.</strong> {hint}
            </p>
            <EmployeeGrid filter={dropdownFilterProps({ multiSelect: true, ...overrides })} open choose={choose} />
        </>
    );
}

export default {
    "Text, checkboxes": () => (
        <Multiple
            hint="Each option has a checkbox, and the chosen values are listed as text. The grid shows the people in any of them."
            choose={["Engineering", "Sales"]}
        />
    ),
    "Labels, checkboxes": () => (
        <Multiple
            hint="With search on, the chosen values show as labels that can be removed one by one."
            overrides={{ filterable: true, selectedItemsStyle: "boxes", selectionMethod: "checkbox" }}
            choose={["Design", "Support"]}
        />
    ),
    "Labels, row click": () => (
        <Multiple
            hint="Without checkboxes, a click on an option row toggles it."
            overrides={{ filterable: true, selectedItemsStyle: "boxes", selectionMethod: "rowClick" }}
            choose={["Finance", "Engineering"]}
        />
    )
};
