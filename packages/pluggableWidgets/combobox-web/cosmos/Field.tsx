import { ReactElement, ReactNode, RefObject, useEffect, useRef } from "react";
import Combobox from "../src/Combobox";
import type { ComboboxContainerProps } from "../typings/ComboboxProps";

const inputValueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;

/**
 * Opens the widget's menu as a person would: it clicks the real toggle once the widget is ready, and types into the
 * real search input. The widget closes its menu when it loses focus, so this only opens it, and never again once the
 * person has closed it.
 */
function useOpenMenu(open: boolean, search?: string): RefObject<HTMLDivElement | null> {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open) {
            return;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const input = ref.current?.querySelector<HTMLInputElement>("input[role=combobox]");
            const toggle = ref.current?.querySelector<HTMLElement>(
                ".widget-combobox-down-arrow, .widget-combobox-input-container"
            );
            if (input && toggle) {
                if (input.getAttribute("aria-expanded") !== "true") {
                    toggle.click();
                } else if (search !== undefined && input.value !== search) {
                    inputValueSetter.call(input, search);
                    input.dispatchEvent(new Event("input", { bubbles: true }));
                } else {
                    clearInterval(timer);
                }
            }
            if (++tries > 60) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [open, search]);
    return ref;
}

/**
 * The widget in a form field: a Mendix app puts the label around it, and the widget uses it for its aria-labelledby.
 * With `open` the menu is open on load, so a page can show it without a click.
 */
export function Field({
    label,
    hint,
    props,
    open = false,
    search
}: {
    label: string;
    hint?: ReactNode;
    props: ComboboxContainerProps;
    open?: boolean;
    search?: string;
}): ReactElement {
    const ref = useOpenMenu(open, search);
    return (
        <div ref={ref} className={open ? "proto-field-block proto-field-open" : "proto-field-block"}>
            <label className="proto-field-label" id={`${props.id}-label`} htmlFor={props.id}>
                {label}
            </label>
            <Combobox {...props} />
            {hint && <p className="proto-field-hint">{hint}</p>}
        </div>
    );
}
