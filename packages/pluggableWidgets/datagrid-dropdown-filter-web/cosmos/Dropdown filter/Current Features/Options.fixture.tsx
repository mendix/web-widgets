import { ReactElement } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { DatagridDropdownFilterContainerProps } from "../../../typings/DatagridDropdownFilterProps";
import { dropdownFilterProps, EmployeeGrid } from "../../useDropdownFilter";

function Options({
    hint,
    overrides = {}
}: {
    hint: string;
    overrides?: Partial<DatagridDropdownFilterContainerProps>;
}): ReactElement {
    return (
        <>
            <p className="proto-idea">
                <strong>Options.</strong> {hint}
            </p>
            <EmployeeGrid filter={dropdownFilterProps(overrides)} open />
        </>
    );
}

export default {
    "From the enumeration": () => (
        <Options hint="With Automatic options on, the list shows every value of the column's enumeration, with its caption." />
    ),
    "Custom options": () => (
        <Options
            hint="With Automatic options off, the developer lists the options, each with a caption and the enumeration value it filters by."
            overrides={{
                auto: false,
                filterOptions: [
                    { caption: dynamic.available("Builders"), value: dynamic.available("Engineering") },
                    { caption: dynamic.available("Customers"), value: dynamic.available("Sales") },
                    { caption: dynamic.available("People"), value: dynamic.available("Support") }
                ]
            }}
        />
    )
};
