import { ReactElement, ReactNode } from "react";
import { BadgeButtonOptions, LogEntry, useBadgeButton } from "./useBadgeButton";
import { BadgeButton } from "../src/BadgeButton";

export function ActionLog({ log }: { log: LogEntry[] }): ReactElement {
    return (
        <div className="badge-button-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet. Click the button.</p>
            )}
        </div>
    );
}

/** The widget on its own, with the actions it ran under it. */
export function Demo({
    showLog = false,
    note,
    ...options
}: BadgeButtonOptions & { showLog?: boolean; note?: ReactNode }): ReactElement {
    const { props, log } = useBadgeButton(options);
    return (
        <div className="badge-button-demo">
            {note && <p className="proto-idea">{note}</p>}
            <div>
                <BadgeButton {...props} />
            </div>
            {showLog && <ActionLog log={log} />}
        </div>
    );
}
