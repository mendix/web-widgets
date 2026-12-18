import { ReactElement, ReactNode } from "react";
import { ClickAction, LogEntry, useProgressCircle } from "./useProgressCircle";
import { ProgressCircle } from "../src/ProgressCircle";
import type { ProgressCircleContainerProps } from "../typings/ProgressCircleProps";

export function ActionLog({ log }: { log: LogEntry[] }): ReactElement {
    return (
        <div className="proto-circle-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet. Click the circle.</p>
            )}
        </div>
    );
}

/** The widget in a box that gives it a size, as a page layout would, with a caption under it. */
export function Stage({ children, caption }: { children: ReactNode; caption?: ReactNode }): ReactElement {
    return (
        <figure className="proto-circle-figure">
            <div className="proto-circle-stage">{children}</div>
            {caption && <figcaption>{caption}</figcaption>}
        </figure>
    );
}

export interface DemoOptions extends Partial<ProgressCircleContainerProps> {
    action?: ClickAction;
    showLog?: boolean;
    note?: ReactNode;
    caption?: ReactNode;
}

/** The widget on its own, with the actions it ran under it. */
export function Demo({ action = "none", showLog = false, note, caption, ...overrides }: DemoOptions): ReactElement {
    const { props, log } = useProgressCircle({ style: { width: 160 }, ...overrides }, action);
    return (
        <div className="proto-circle-demo">
            {note && <p className="proto-idea">{note}</p>}
            <Stage caption={caption}>
                <ProgressCircle {...props} />
            </Stage>
            {showLog && <ActionLog log={log} />}
        </div>
    );
}

/** One circle in its box with a caption, for rows of circles. */
export function Circle({
    caption,
    ...overrides
}: Partial<ProgressCircleContainerProps> & { caption?: ReactNode }): ReactElement {
    const { props } = useProgressCircle({
        style: { width: 140 },
        showLabel: true,
        labelType: "percentage",
        ...overrides
    });
    return (
        <Stage caption={caption}>
            <ProgressCircle {...props} />
        </Stage>
    );
}

/** Several circles side by side, each with its own caption. */
export function Row({ children }: { children: ReactNode }): ReactElement {
    return <div className="proto-circle-row">{children}</div>;
}
