import { ReactElement, ReactNode } from "react";
import { BadgeOptions, LogEntry, useBadge } from "./useBadge";
import Badge from "../src/Badge";

export function ActionLog({ log, hint }: { log: LogEntry[]; hint?: string }): ReactElement {
    return (
        <div className="badge-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{hint ?? "Nothing yet. Click the badge."}</p>
            )}
        </div>
    );
}

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

/** One real widget with the options a page passes. `children` can read the log or add boxes next to it. */
export function Demo({
    hint,
    showLog = false,
    children,
    ...options
}: BadgeOptions & { hint?: ReactNode; showLog?: boolean; children?: ReactNode }): ReactElement {
    const { props, log } = useBadge(options);
    return (
        <div className="badge-demo">
            {hint && <Hint>{hint}</Hint>}
            <div className="badge-row">
                <Badge {...props} />
            </div>
            {showLog && <ActionLog log={log} />}
            {children}
        </div>
    );
}
