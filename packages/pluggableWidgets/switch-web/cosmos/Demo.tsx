import { ReactElement, ReactNode, useId } from "react";
import { SwitchOptions, useSwitch } from "./useSwitch";
import { Switch } from "../src/Switch";

export function ActionLog({ log }: { log: Array<{ id: number; text: string }> }): ReactElement {
    return (
        <div className="switch-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet. Turn the switch on or off.</p>
            )}
        </div>
    );
}

export function ValueBox({ checked }: { checked: boolean }): ReactElement {
    return (
        <div className="switch-box">
            <h4>Value in the attribute</h4>
            <p>
                <code>{String(checked)}</code>
            </p>
        </div>
    );
}

/**
 * A Mendix page labels the widget with `<label id="{id}-label" for="{id}">`, which the switch refers to. The label sits
 * above the switch as in a vertical form layout.
 */
export function Labelled({
    id,
    label,
    children
}: {
    id: string;
    label?: string | null;
    children: ReactNode;
}): ReactElement {
    return (
        <div className="form-group">
            {label != null && (
                <label id={`${id}-label`} htmlFor={id} className="control-label">
                    {label}
                </label>
            )}
            {children}
        </div>
    );
}

type DemoOptions = Omit<SwitchOptions, "id"> & {
    /** `null` leaves the label out. */
    label?: string | null;
    showValue?: boolean;
    showLog?: boolean;
    children?: (id: string) => ReactNode;
};

/** The widget in a form field, with the value it holds and the actions it ran. */
export function Demo({
    label = "Notifications",
    showValue = true,
    showLog = false,
    children,
    ...options
}: DemoOptions): ReactElement {
    const id = `switch${useId().replace(/:/g, "")}`;
    const { props, checked, log } = useSwitch({ id, ...options });
    return (
        <div className="switch-demo">
            <Labelled id={id} label={label}>
                <Switch {...props} />
            </Labelled>
            {showValue && <ValueBox checked={checked} />}
            {showLog && <ActionLog log={log} />}
            {children?.(id)}
        </div>
    );
}
