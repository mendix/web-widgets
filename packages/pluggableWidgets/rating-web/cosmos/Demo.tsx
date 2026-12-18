import { ReactElement, ReactNode, useId } from "react";
import { RatingOptions, useRating } from "./useRating";
import { StarRating } from "../src/StarRating";

export function ActionLog({ log }: { log: Array<{ id: number; text: string }> }): ReactElement {
    return (
        <div className="rating-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet. Click a star.</p>
            )}
        </div>
    );
}

export function ValueBox({ value }: { value: number }): ReactElement {
    return (
        <div className="rating-box">
            <h4>Value in the attribute</h4>
            <p>
                <code>{value}</code>
            </p>
        </div>
    );
}

/** The label sits above the stars as in a vertical form layout. The widget has no id for a label to point to. */
export function Labelled({ label, children }: { label?: string | null; children: ReactNode }): ReactElement {
    return (
        <div className="form-group">
            {label != null && <span className="control-label">{label}</span>}
            {children}
        </div>
    );
}

type DemoOptions = Omit<RatingOptions, "id"> & {
    label?: string | null;
    showValue?: boolean;
    showLog?: boolean;
    children?: ReactNode;
};

/** The widget in a form field, with the value it holds and the actions it ran. */
export function Demo({
    label = "How was your visit?",
    showValue = true,
    showLog = false,
    children,
    ...options
}: DemoOptions): ReactElement {
    const id = `rating${useId().replace(/:/g, "")}`;
    const { props, value, log } = useRating({ id, ...options });
    return (
        <div className="rating-demo">
            <Labelled label={label}>
                <StarRating {...props} />
            </Labelled>
            {showValue && <ValueBox value={value} />}
            {showLog && <ActionLog log={log} />}
            {children}
        </div>
    );
}
