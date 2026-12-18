import { ReactElement, useCallback, useState } from "react";
import { Field } from "../../Field";
import { loggedAction, loggedSearchAction, useCombobox } from "../../useCombobox";

export default function Events(): ReactElement {
    const [lines, setLines] = useState<Array<{ id: number; text: string }>>([]);
    const log = useCallback((text: string) => setLines(current => [...current, { id: current.length, text }]), []);
    const props = useCombobox({
        lazyLoading: false,
        filterInputDebounceInterval: 100,
        onEnterEvent: loggedAction("On enter", log),
        onLeaveEvent: loggedAction("On leave", log),
        onChangeFilterInputEvent: loggedSearchAction(log)
    });
    return (
        <>
            <Field
                label="Country"
                hint="Click into the field, type a search, then click outside. Each event runs a Mendix action."
                props={props}
            />
            <ul className="proto-log" aria-label="Events that ran">
                {lines.length === 0 ? <li>No events yet.</li> : lines.map(line => <li key={line.id}>{line.text}</li>)}
            </ul>
        </>
    );
}
