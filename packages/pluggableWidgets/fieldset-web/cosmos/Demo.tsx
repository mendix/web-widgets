import { ReactElement, ReactNode, useId } from "react";
import { fieldsetProps, FieldsetOptions } from "./useFieldset";
import Fieldset from "../src/Fieldset";

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

/** An Atlas form group, the way a developer builds a form with a label and an input. */
export function Field({
    label,
    defaultValue,
    placeholder
}: {
    label: string;
    defaultValue?: string;
    placeholder?: string;
}): ReactElement {
    const id = useId();
    return (
        <div className="form-group">
            <label htmlFor={id} className="control-label">
                {label}
            </label>
            <input id={id} type="text" className="form-control" defaultValue={defaultValue} placeholder={placeholder} />
        </div>
    );
}

export function AddressFields(): ReactElement {
    return (
        <>
            <Field label="Street" defaultValue="Rotterdam Weg 12" />
            <Field label="City" defaultValue="Rotterdam" />
            <Field label="Postal code" defaultValue="3011 AB" />
        </>
    );
}

export function ContactFields(): ReactElement {
    return (
        <>
            <Field label="Email" placeholder="name@example.com" />
            <Field label="Phone" placeholder="+31 10 123 4567" />
        </>
    );
}

/** One real Fieldset with the options a page passes. Without `children` it holds the address fields. */
export function Demo({
    hint,
    children,
    ...options
}: FieldsetOptions & { hint?: ReactNode; children?: ReactNode }): ReactElement {
    return (
        <div className="fieldset-demo">
            {hint && <Hint>{hint}</Hint>}
            <Fieldset
                {...fieldsetProps({ content: children === undefined ? <AddressFields /> : children, ...options })}
            />
        </div>
    );
}
