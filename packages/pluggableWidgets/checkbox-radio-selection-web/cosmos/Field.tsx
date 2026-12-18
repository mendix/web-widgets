import { ReactElement, ReactNode, useEffect, useState } from "react";
import CheckboxRadioSelection from "../src/CheckboxRadioSelection";
import type { CheckboxRadioSelectionContainerProps } from "../typings/CheckboxRadioSelectionProps";

/**
 * The widget in a form field: a Mendix app puts the label around it, and the widget uses it for its aria-labelledby.
 * The widget looks for that label while it renders, so it only finds one that is already on the page. With `labelFirst`
 * the widget mounts after the label does.
 */
export function Field({
    label,
    hint,
    props,
    labelFirst = false
}: {
    label: string;
    hint?: ReactNode;
    props: CheckboxRadioSelectionContainerProps;
    labelFirst?: boolean;
}): ReactElement {
    const [labelShown, setLabelShown] = useState(!labelFirst);
    useEffect(() => {
        const timer = setTimeout(() => setLabelShown(true));
        return () => clearTimeout(timer);
    }, []);
    return (
        <div className="proto-field-block">
            <label className="proto-field-label" id={`${props.id}-label`} htmlFor={props.id}>
                {label}
            </label>
            {labelShown && <CheckboxRadioSelection {...props} />}
            {hint && <p className="proto-field-hint">{hint}</p>}
        </div>
    );
}
