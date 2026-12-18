import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import type { DatagridDropdownFilterContainerProps } from "../../typings/DatagridDropdownFilterProps";
import { dropdownFilterPaneTitle, dropdownFilterTabs, textProperties } from "../dropdownFilterPane";
import { dropdownFilterProps, EmployeeGrid } from "../useDropdownFilter";

export default function Overview(): ReactElement {
    const [settings, setSettings] = useState<Partial<DatagridDropdownFilterContainerProps>>({});
    const props = dropdownFilterProps(settings);
    const tabs = dropdownFilterTabs(props, (key, value) => {
        setSettings(current => {
            if (key === "defaultValue" && value === "") {
                return { ...current, defaultValue: undefined };
            }
            return {
                ...current,
                [key]: (textProperties as readonly string[]).includes(key) ? dynamic.available(String(value)) : value
            };
        });
    });
    return (
        <StudioPro title={dropdownFilterPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Drop-down filter is for.</strong> It lets people filter a Data grid 2 or a Gallery by
                picking a value from a list. A Mendix developer places it in a column&apos;s Filter placeholder, where
                it takes the column&apos;s enumeration or Boolean and lists its values, or points it at an association
                and lists the associated objects. People can pick one value or several, search the list, and it can
                start with a default value.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <EmployeeGrid key={JSON.stringify(settings)} filter={props} open />
        </StudioPro>
    );
}
