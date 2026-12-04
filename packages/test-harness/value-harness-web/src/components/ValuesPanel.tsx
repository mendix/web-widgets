import { observer } from "mobx-react-lite";
import { ReactElement } from "react";
import { clockTime, describeChange, pretty } from "../harness/format";
import { ValuesView } from "../harness/values-view";

export interface ValuesSection {
    title: string;
    match(atom: string): boolean;
}

interface ValuesPanelProps {
    view: ValuesView;
    sections: ValuesSection[];
}

function SectionValues({ view, atoms }: { view: ValuesView; atoms: string[] }): ReactElement {
    return (
        <pre className="harness-values__json">
            <code>
                {"{\n"}
                {atoms.map((atom, index) => {
                    const { value, revision } = view.values.get(atom)!;
                    const comma = index < atoms.length - 1 ? "," : "";
                    return (
                        <span
                            key={`${atom}:${revision}`}
                            className={
                                revision > 1
                                    ? "harness-values__entry harness-values__entry--changed"
                                    : "harness-values__entry"
                            }
                            data-atom={atom}
                        >
                            {`  ${JSON.stringify(atom)}: ${pretty(value, "  ")}${comma}\n`}
                        </span>
                    );
                })}
                {"}"}
            </code>
        </pre>
    );
}

export const ValuesPanel = observer(function ValuesPanel({ view, sections }: ValuesPanelProps): ReactElement {
    const atoms = [...view.values.keys()];
    const grouped = sections.map(section => ({ title: section.title, atoms: atoms.filter(section.match) }));
    const other = atoms.filter(atom => !sections.some(section => section.match(atom)));
    if (other.length > 0) {
        grouped.push({ title: "other", atoms: other });
    }

    return (
        <section className="harness-values" aria-label="Harness values">
            <div className="harness-values__sections">
                {grouped
                    .filter(group => group.atoms.length > 0)
                    .map(group => (
                        <div key={group.title} className="harness-values__section">
                            <h4 className="harness-values__title">{group.title}</h4>
                            <SectionValues view={view} atoms={group.atoms} />
                        </div>
                    ))}
            </div>
            <div className="harness-values__section">
                <h4 className="harness-values__title">last changes</h4>
                {view.changes.length === 0 ? (
                    <p className="harness-values__empty">No changes yet.</p>
                ) : (
                    <ol className="harness-values__changes" aria-label="Last changes">
                        {view.changes.map(change => (
                            <li key={change.seq}>
                                <code>
                                    <span className="harness-values__time">{clockTime(change.time)}</span>{" "}
                                    <strong>{change.atom}</strong> {describeChange(change.from, change.to)}
                                </code>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </section>
    );
});
