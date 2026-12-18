import { ReactElement, ReactNode, RefObject, useEffect, useId, useRef } from "react";
import { ColorPickerOptions, LogEntry, useColorPicker } from "./useColorPicker";
import { ColorPicker } from "../src/ColorPicker";
import type { ColorPickerContainerProps } from "../typings/ColorPickerProps";

export function ValueBox({ color }: { color: string }): ReactElement {
    return (
        <div className="cp-box">
            <h4>Value in the attribute</h4>
            <p>
                <span className="cp-swatch" style={{ background: color || "transparent" }} aria-hidden />
                <code>{color || "(empty)"}</code>
            </p>
        </div>
    );
}

export function ActionLog({ log }: { log: LogEntry[] }): ReactElement {
    return (
        <div className="cp-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet. Choose a colour.</p>
            )}
        </div>
    );
}

/**
 * A Mendix page labels the widget with `<label for="{id}">`. The label sits above the widget as in a vertical form
 * layout.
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

/** Presses the real colour button once it is on the page, as a person would, so the picker is open on load. */
export function useOpenPicker(enabled: boolean): RefObject<HTMLDivElement | null> {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!enabled) {
            return undefined;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const button = hostRef.current?.querySelector<HTMLButtonElement>(".widget-color-picker button.btn");
            if (button) {
                button.click();
                clearInterval(timer);
            } else if (++tries > 40) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [enabled]);
    return hostRef;
}

export function Widget({ props, open = true }: { props: ColorPickerContainerProps; open?: boolean }): ReactElement {
    const hostRef = useOpenPicker(open && props.mode !== "inline");
    return (
        <div ref={hostRef} className="cp-widget">
            <ColorPicker {...props} />
        </div>
    );
}

type DemoOptions = Omit<ColorPickerOptions, "id"> & {
    /** `null` leaves the label out. */
    label?: string | null;
    showValue?: boolean;
    showLog?: boolean;
    /** Open the picker on load. */
    open?: boolean;
    children?: ReactNode;
};

/** The widget in a form field, with the value it holds and the actions it ran beside it. */
export function Demo({
    label = "Brand colour",
    showValue = true,
    showLog = false,
    open = true,
    children,
    ...options
}: DemoOptions): ReactElement {
    const id = `colorpicker${useId().replace(/:/g, "")}`;
    const { props, color, log } = useColorPicker({ id, ...options });
    return (
        <div className="cp-demo">
            <Labelled id={id} label={label}>
                <Widget props={props} open={open} />
            </Labelled>
            <div className="cp-side">
                {showValue && <ValueBox color={color} />}
                {showLog && <ActionLog log={log} />}
                {children}
            </div>
        </div>
    );
}
