import { ReactElement, useCallback, useState } from "react";
import type { CheckboxRadioSelectionContainerProps } from "../../../typings/CheckboxRadioSelectionProps";
import { Field } from "../../Field";
import { CheckboxRadioSetup, loggedAction, useCheckboxRadio } from "../../useCheckboxRadio";

function Events({
    label,
    overrides,
    setup
}: {
    label: string;
    overrides: Partial<CheckboxRadioSelectionContainerProps>;
    setup: CheckboxRadioSetup;
}): ReactElement {
    const [lines, setLines] = useState<Array<{ id: number; text: string }>>([]);
    const log = useCallback((text: string) => setLines(current => [...current, { id: current.length, text }]), []);
    const props = useCheckboxRadio({ ...overrides, onChangeEvent: loggedAction("On change", log) }, setup);
    return (
        <>
            <Field label={label} hint="Choose an option. Each change runs a Mendix action." props={props} />
            <ul className="proto-log" aria-label="Events that ran">
                {lines.length === 0 ? <li>No events yet.</li> : lines.map(line => <li key={line.id}>{line.text}</li>)}
            </ul>
        </>
    );
}

export default {
    Enumeration: () => (
        <Events label="Priority" overrides={{ optionsSourceType: "enumeration" }} setup={{ priority: "low" }} />
    ),
    "Reference set": () => <Events label="Countries visited" overrides={{}} setup={{ multi: true }} />,
    "Static values": () => <Events label="Language" overrides={{ source: "static" }} setup={{ language: "en" }} />
};
