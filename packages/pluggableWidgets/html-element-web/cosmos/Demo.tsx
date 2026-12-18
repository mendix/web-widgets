import { ReactElement, ReactNode, useEffect, useRef, useState } from "react";
import { ElementOptions, LogEntry, useHtmlElement } from "./useHtmlElement";
import { HTMLElement as HTMLElementWidget } from "../src/HTMLElement";

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

export function ActionLog({
    log,
    onClear,
    hint
}: {
    log: LogEntry[];
    onClear?: () => void;
    hint?: string;
}): ReactElement {
    return (
        <div className="he-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{hint ?? "Nothing yet. Click the element."}</p>
            )}
            {onClear && log.length > 0 && (
                <button type="button" className="btn btn-default he-clear" onClick={onClear}>
                    Clear
                </button>
            )}
        </div>
    );
}

/** The HTML the widget wrote into the page, read back from the page itself. */
export function Markup({ stage }: { stage: HTMLElement | null }): ReactElement {
    const [html, setHtml] = useState("");
    useEffect(() => {
        if (!stage) {
            return;
        }
        const read = (): void => setHtml(stage.innerHTML);
        read();
        const observer = new MutationObserver(read);
        observer.observe(stage, { subtree: true, childList: true, attributes: true, characterData: true });
        return () => observer.disconnect();
    }, [stage]);
    return (
        <div className="he-box">
            <h4>HTML in the page</h4>
            <pre className="he-markup">{html || "(nothing)"}</pre>
        </div>
    );
}

export function Stage({ children }: { children: ReactNode }): ReactElement {
    return <div className="he-stage">{children}</div>;
}

/** One real widget with the options a page passes. `children` can read the log or add boxes next to it. */
export function Demo({
    hint,
    showLog = false,
    showMarkup = false,
    children,
    ...options
}: ElementOptions & { hint?: ReactNode; showLog?: boolean; showMarkup?: boolean; children?: ReactNode }): ReactElement {
    const { props, log, clear } = useHtmlElement(options);
    const [stage, setStage] = useState<HTMLElement | null>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    useEffect(() => setStage(stageRef.current), []);
    return (
        <div className="he-demo">
            {hint && <Hint>{hint}</Hint>}
            <div className="he-stage" ref={stageRef}>
                <HTMLElementWidget {...props} />
            </div>
            {showLog && <ActionLog log={log} onClear={clear} />}
            {showMarkup && <Markup stage={stage} />}
            {children}
        </div>
    );
}
