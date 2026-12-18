import { ReactElement, ReactNode } from "react";
import { Field } from "./Field";
import { CheckboxRadioSetup, useCheckboxRadio } from "./useCheckboxRadio";
import type { CheckboxRadioSelectionContainerProps } from "../typings/CheckboxRadioSelectionProps";

/** One field with the widget set up the way a variant needs it. */
export function Demo({
    label = "Country",
    hint,
    overrides = {},
    setup = {},
    below
}: {
    label?: string;
    hint?: ReactNode;
    overrides?: Partial<CheckboxRadioSelectionContainerProps>;
    setup?: CheckboxRadioSetup;
    below?: (props: CheckboxRadioSelectionContainerProps) => ReactNode;
}): ReactElement {
    const props = useCheckboxRadio(overrides, setup);
    return (
        <>
            <Field label={label} hint={hint} props={props} />
            {below?.(props)}
        </>
    );
}
