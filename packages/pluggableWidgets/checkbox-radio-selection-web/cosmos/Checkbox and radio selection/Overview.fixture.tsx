import { ReactElement, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import { StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import type { CheckboxRadioSelectionContainerProps } from "../../typings/CheckboxRadioSelectionProps";
import { checkboxRadioPaneTitle, checkboxRadioTabs } from "../checkboxRadioPane";
import { Field } from "../Field";
import { useCheckboxRadio } from "../useCheckboxRadio";

const textProperties = ["noOptionsText", "ariaLabel", "groupName"];
const yesNoExpressions = ["ariaRequired", "customEditabilityExpression"];

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with.
    const [settings, setSettings] = useState<Partial<CheckboxRadioSelectionContainerProps>>({});
    const [multi, setMulti] = useState(true);
    const props = useCheckboxRadio(settings, { selected: ["NL", "BR"], multi, priority: "medium", language: "en" });
    const tabs = checkboxRadioTabs(props, multi, (key, value) => {
        if (key === "multi") {
            setMulti(Boolean(value));
        } else {
            setSettings(current => ({
                ...current,
                [key]: textProperties.includes(key)
                    ? dynamic.available(String(value))
                    : yesNoExpressions.includes(key)
                      ? dynamic.available(Boolean(value))
                      : value
            }));
        }
    });
    return (
        <StudioPro title={checkboxRadioPaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Checkbox and radio selection is for.</strong> Studio Pro calls it the Option Selector.
                It shows every option at once, so a person sees them all before choosing: radio buttons to pick one
                value, checkboxes to pick several, or a single checkbox for a Boolean. A Mendix developer binds it to an
                enumeration, a Boolean, a reference or reference set, a list from the database, or a few fixed values.
                It suits short lists, where a drop-down would hide the choices.
            </p>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            <Field
                key={JSON.stringify({ settings, multi })}
                label="Country"
                hint="Bound to the Country of the task. Change the data source in the pane to see the other kinds."
                props={props}
            />
        </StudioPro>
    );
}
