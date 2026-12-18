import { ReactElement, useEffect, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { CheckboxRadioSelectionContainerProps } from "../../../typings/CheckboxRadioSelectionProps";
import { Field } from "../../Field";
import { useCheckboxRadio } from "../../useCheckboxRadio";

/** The attributes the real widget put on its group and its inputs, read from the page. */
function Readout({ id }: { id: string }): ReactElement {
    const [lines, setLines] = useState<string[]>([]);
    useEffect(() => {
        const read = (): void => {
            const group = document.getElementById(id);
            if (!group) {
                return;
            }
            const names = [...new Set(Array.from(group.querySelectorAll("input")).map(input => input.name))];
            setLines([
                `role: ${group.getAttribute("role")}`,
                `aria-labelledby: ${group.getAttribute("aria-labelledby") ?? "none"}`,
                `aria-label: ${group.getAttribute("aria-label") ?? "none"}`,
                `aria-required: ${group.getAttribute("aria-required") ?? "none"}`,
                `input name: ${names.join(", ")}`
            ]);
        };
        const timer = setTimeout(read);
        const observer = new MutationObserver(read);
        observer.observe(document.body, { attributes: true, childList: true, subtree: true });
        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, [id]);
    return (
        <ul className="proto-log" aria-label="What the widget put on the page">
            {lines.map(line => (
                <li key={line}>{line}</li>
            ))}
        </ul>
    );
}

function Accessible({
    overrides,
    hint
}: {
    overrides: Partial<CheckboxRadioSelectionContainerProps>;
    hint: string;
}): ReactElement {
    const props = useCheckboxRadio(overrides, { multi: true, selected: ["BR"] });
    return (
        <>
            <Field label="Countries visited" hint={hint} props={props} labelFirst />
            <Readout id={props.id} />
        </>
    );
}

export default {
    "Named by the label": () => (
        <Accessible
            hint="The widget finds the label that is already on the page, and uses it to name the group."
            overrides={{}}
        />
    ),
    "Group name": () => (
        <Accessible
            hint="The group name is the name of every input, so a form post carries it."
            overrides={{ groupName: dynamic.available("countries-visited") }}
        />
    ),
    "Aria label and required": () => (
        <Accessible
            hint="The aria label gives the group a name, and aria required tells a screen reader a choice is needed."
            overrides={{
                ariaLabel: dynamic.available("Countries you have visited"),
                ariaRequired: dynamic.available(true)
            }}
        />
    )
};
