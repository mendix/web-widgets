import { ReactElement, ReactNode, useCallback, useEffect, useId, useRef } from "react";
import { drawSample, LogEntry, SavedImage, SignatureOptions, useSignature } from "./useSignature";
import Signature from "../src/Signature";

export function Note({ children }: { children: ReactNode }): ReactElement {
    return <p className="signature-note">{children}</p>;
}

export function SavedBox({ saved }: { saved?: SavedImage }): ReactElement {
    return (
        <div className="signature-box">
            <h4>Image saved in the attribute</h4>
            {saved ? (
                <div className="signature-saved">
                    <img src={saved.url} alt="The saved signature" />
                    <dl>
                        <dt>File name</dt>
                        <dd>
                            <code>{saved.name}</code>
                        </dd>
                        <dt>Type and size</dt>
                        <dd>
                            {saved.type}, {saved.size} bytes
                        </dd>
                    </dl>
                </div>
            ) : (
                <p>Nothing yet. Draw in the box.</p>
            )}
        </div>
    );
}

export function HasSignatureBox({ value, onClear }: { value: boolean; onClear: () => void }): ReactElement {
    return (
        <div className="signature-box">
            <h4>Has signature (Boolean attribute)</h4>
            <p>
                <code>{String(value)}</code>{" "}
                <button type="button" className="btn btn-default btn-sm" onClick={onClear}>
                    Set it to false
                </button>
            </p>
            <p className="signature-note">
                Setting it to false, as a microflow would, clears the drawing. The stored image stays, as the widget's
                description says.
            </p>
        </div>
    );
}

export function ActionLog({ log }: { log: LogEntry[] }): ReactElement {
    return (
        <div className="signature-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet. Draw in the box and lift the pointer.</p>
            )}
        </div>
    );
}

export type DemoOptions = Omit<SignatureOptions, "id"> & {
    label?: string | null;
    /** Draws a sample stroke once the widget has started its pad. */
    sample?: "wave" | "line";
    showSaved?: boolean;
    showHasSignature?: boolean;
    showLog?: boolean;
    remountKey?: string;
    children?: ReactNode;
};

/** The widget in a form field, with the image it saved, the Boolean attribute and the actions it ran. */
export function Demo({
    label = "Your signature",
    sample,
    showSaved = true,
    showHasSignature = false,
    showLog = false,
    remountKey,
    children,
    ...options
}: DemoOptions): ReactElement {
    const id = `signature${useId().replace(/:/g, "")}`;
    const hostRef = useRef<HTMLDivElement>(null);
    const { props, saved, hasSignature, log, clear } = useSignature({
        id,
        withHasSignature: showHasSignature || options.withHasSignature,
        withAction: showLog || options.withAction,
        ...options
    });

    const draw = useCallback((shape: "wave" | "line") => {
        if (hostRef.current) {
            drawSample(hostRef.current, shape).catch(() => undefined);
        }
    }, []);

    useEffect(() => {
        if (!sample) {
            return;
        }
        const timer = setTimeout(() => draw(sample), 800);
        return () => clearTimeout(timer);
    }, [sample, draw]);

    return (
        <div className="signature-demo" ref={hostRef}>
            <div className="form-group">
                {label != null && <span className="control-label">{label}</span>}
                <div className="signature-frame">
                    {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                    <Signature key={remountKey} {...props} />
                </div>
            </div>
            <div className="signature-tools">
                <button type="button" className="btn btn-default btn-sm" onClick={() => draw("wave")}>
                    Draw a sample stroke
                </button>
                <span className="signature-note">
                    This button sends the same pointer events a mouse does. You can also draw with the mouse.
                </span>
            </div>
            {showSaved && <SavedBox saved={saved} />}
            {(showHasSignature || options.withHasSignature) && <HasSignatureBox value={hasSignature} onClear={clear} />}
            {(showLog || options.withAction) && <ActionLog log={log} />}
            {children}
        </div>
    );
}
