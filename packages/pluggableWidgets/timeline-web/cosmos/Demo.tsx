import { ReactElement, ReactNode } from "react";
import { LogEntry, TimelineOptions, useTimeline } from "./useTimeline";
import Timeline from "../src/Timeline";

export function ActionLog({ log, hint }: { log: LogEntry[]; hint?: string }): ReactElement {
    return (
        <div className="timeline-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{hint ?? "Nothing yet. Click an event."}</p>
            )}
        </div>
    );
}

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

/** One real widget with the options a page passes. `children` can add boxes next to it. */
export function Demo({
    hint,
    showLog = false,
    children,
    ...options
}: TimelineOptions & { hint?: ReactNode; showLog?: boolean; children?: ReactNode }): ReactElement {
    const { props, log } = useTimeline(options);
    return (
        <div className="timeline-demo">
            {hint && <Hint>{hint}</Hint>}
            <Timeline {...props} />
            {showLog && <ActionLog log={log} />}
            {children}
        </div>
    );
}
