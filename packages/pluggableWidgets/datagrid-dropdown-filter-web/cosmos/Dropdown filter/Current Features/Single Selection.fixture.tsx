import { ReactElement } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { DatagridDropdownFilterContainerProps } from "../../../typings/DatagridDropdownFilterProps";
import { dropdownFilterProps, EmployeeGrid } from "../../useDropdownFilter";

function Single({
    hint,
    overrides = {}
}: {
    hint: string;
    overrides?: Partial<DatagridDropdownFilterContainerProps>;
}): ReactElement {
    return (
        <>
            <p className="proto-idea">
                <strong>Single selection.</strong> {hint}
            </p>
            <EmployeeGrid filter={dropdownFilterProps(overrides)} open />
        </>
    );
}

export default {
    Default: () => (
        <Single hint="The list starts with an empty option that clears the filter. Pick a department to filter the grid." />
    ),
    "Default value": () => (
        <Single
            hint="The filter starts on the value the developer sets, and the grid is filtered from the start."
            overrides={{ defaultValue: dynamic.available("Engineering") }}
        />
    ),
    "Empty option text": () => (
        <Single
            hint="The developer words the empty option, for example 'All departments'."
            overrides={{ emptyOptionCaption: dynamic.available("All departments") }}
        />
    ),
    "Not clearable": () => (
        <Single
            hint="With Clearable off there is no way to clear the value once it is picked."
            overrides={{ clearable: false, defaultValue: dynamic.available("Sales") }}
        />
    ),
    "Default value loading": () => (
        <Single
            hint="While the default value is still loading, the widget shows a loader instead of the control."
            overrides={{ defaultValue: dynamic.loading() }}
        />
    )
};
