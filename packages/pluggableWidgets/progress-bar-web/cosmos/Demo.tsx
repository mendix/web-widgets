import { ReactElement, ReactNode } from "react";
import { LogEntry, ProgressBarOptions, useProgressBar } from "./useProgressBar";
import { ProgressBar } from "../src/ProgressBar";

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

export function ActionLog({ log, hint }: { log: LogEntry[]; hint?: string }): ReactElement {
    return (
        <div className="progress-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{hint ?? "Nothing yet. Click the bar."}</p>
            )}
        </div>
    );
}

/** One real widget with the options a page passes. `children` can add boxes next to it. */
export function Demo({
    hint,
    showLog = false,
    children,
    ...options
}: ProgressBarOptions & { hint?: ReactNode; showLog?: boolean; children?: ReactNode }): ReactElement {
    const { props, log } = useProgressBar(options);
    return (
        <div className="progress-demo">
            {hint && <Hint>{hint}</Hint>}
            <ProgressBar {...props} />
            {showLog && <ActionLog log={log} />}
            {children}
        </div>
    );
}
