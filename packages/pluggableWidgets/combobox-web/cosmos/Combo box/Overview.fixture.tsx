import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import type { ComboboxContainerProps } from "../../typings/ComboboxProps";
import { comboboxPaneTitle, comboboxTabs } from "../comboboxPane";
import { Field } from "../Field";
import { useCombobox } from "../useCombobox";

const textProperties = ["emptyOptionText", "noOptionsText", "selectAllButtonCaption"];

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with.
    const [settings, setSettings] = useState<Partial<ComboboxContainerProps>>({});
    const [multi, setMulti] = useState(true);
    const props = useCombobox(settings, {
        selected: ["NL", "BR"],
        multi,
        priority: "medium",
        active: true,
        language: "en"
    });
    const tabs = comboboxTabs(props, multi, (key, value) => {
        if (key === "multi") {
            setMulti(Boolean(value));
        } else {
            setSettings(current => ({
                ...current,
                [key]: textProperties.includes(key) ? dynamic.available(String(value)) : value
            }));
        }
    });
    return (
        <StudioPro title={comboboxPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Combo box is for.</strong> It lets a person pick one value, or several, from a list,
                with search. A Mendix developer binds it to a value: an association to another entity, an enumeration, a
                Boolean, a few fixed values, or a list from the database. The widget handles the menu, the search, the
                keyboard and clearing. It is the usual choice instead of a drop-down when the list is long, and for
                picking several related objects.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Field
                key={JSON.stringify({ settings, multi })}
                label="Country"
                open
                hint="Bound to the Country of the task. Change the data source in the pane to see the other kinds."
                props={props}
            />
        </StudioPro>
    );
}
