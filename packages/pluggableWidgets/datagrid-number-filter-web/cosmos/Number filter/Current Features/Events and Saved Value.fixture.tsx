import { Big } from "big.js";
import type { ActionValue, EditableValue } from "mendix";
import { ReactElement, useCallback, useMemo, useState } from "react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { defaultSettings, type FilterExtras, type FilterSettings, SalaryGrid } from "../../numberFilter";

const settings: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual" };

export default function EventsAndSavedValue(): ReactElement {
    const [lines, setLines] = useState<Array<{ id: number; text: string }>>([]);
    const [saved, setSaved] = useState<string>("(nothing yet)");
    const log = useCallback((text: string) => setLines(current => [...current, { id: current.length, text }]), []);
    // The widget only calls these, so they keep their identity and the filter keeps what a person typed.
    const extras = useMemo<FilterExtras>(() => {
        const onChange = { canExecute: true, isExecuting: false, execute: () => log("On change ran") } as ActionValue;
        const valueAttribute = new EditableValueBuilder<Big>().build() as EditableValue<Big>;
        Object.assign(valueAttribute, {
            setValue: (value?: Big) => setSaved(value === undefined ? "(empty)" : value.toString())
        });
        return { onChange, valueAttribute };
    }, [log]);
    return (
        <>
            <p className="proto-idea">
                <strong>Events and saved value.</strong> When the value or the comparison changes, the filter runs the
                On change action and stores the value in the Saved attribute. Type a number or change the comparison to
                see both.
            </p>
            <SalaryGrid settings={settings} extras={extras} />
            <p className="proto-event-saved">
                Saved attribute: <strong>{saved}</strong>
            </p>
            <ul className="proto-event-log" aria-label="Events that ran">
                {lines.length === 0 ? <li>No events yet.</li> : lines.map(line => <li key={line.id}>{line.text}</li>)}
            </ul>
        </>
    );
}
