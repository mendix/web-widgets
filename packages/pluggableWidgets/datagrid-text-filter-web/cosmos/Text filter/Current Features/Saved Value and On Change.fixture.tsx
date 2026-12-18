import { ReactElement, useCallback, useMemo, useState } from "react";
import { FilterGrid, loggedAction, textFilter, useSavedAttribute } from "../../useTextFilter";

export default function SavedValueAndOnChange(): ReactElement {
    const [lines, setLines] = useState<Array<{ id: number; text: string }>>([]);
    const log = useCallback((text: string) => setLines(current => [...current, { id: current.length, text }]), []);
    const { attribute, saved } = useSavedAttribute();
    const filter = useMemo(
        () => textFilter({ delay: 200 }, { valueAttribute: attribute, onChange: loggedAction(log) }),
        [attribute, log]
    );
    return (
        <>
            <p className="proto-idea">
                <strong>Saved attribute and On change.</strong> The filter can store its last value in an attribute, so
                the app can keep it, and it can run an action each time the value or the comparison changes. Type a
                name, or change the comparison.
            </p>
            <FilterGrid filter={filter} />
            <dl className="proto-about" style={{ maxWidth: 520, marginTop: 16 }}>
                <dt>Saved attribute</dt>
                <dd aria-label="Saved attribute value">{saved === "" ? "(empty)" : saved}</dd>
            </dl>
            <ul className="proto-log" aria-label="Actions that ran">
                {lines.length === 0 ? <li>No action yet.</li> : lines.map(line => <li key={line.id}>{line.text}</li>)}
            </ul>
        </>
    );
}
