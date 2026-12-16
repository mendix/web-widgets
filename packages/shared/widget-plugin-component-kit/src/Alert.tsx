import classNames from "classnames";
import { Children, ReactElement, ReactNode } from "react";

export interface AlertProps {
    children?: ReactNode;
    className?: string;
    bootstrapStyle: "default" | "primary" | "success" | "info" | "warning" | "danger";
    id?: string;
    role?: string;
}

export interface ValidationAlertProps {
    children?: ReactNode;
    className?: string;
    /**
     * Required so the input can point at the message with `aria-describedby`.
     * Build it with {@link getValidationErrorId}.
     */
    id: string;
}

/**
 * The id of the validation message that belongs to the input with id `inputId`.
 * Pass it to `ValidationAlert` as `id`, and to the input as `aria-describedby`
 * (together with `aria-invalid`) while a message is shown.
 */
export function getValidationErrorId(inputId: string): string {
    return `${inputId}-validation-message`;
}

// cloning from https://gitlab.rnd.mendix.com/appdev/appdev/-/blob/master/client/src/widgets/web/helpers/Alert.tsx
export const ValidationAlert = ({ className, children, id }: ValidationAlertProps): ReactElement => (
    <Alert className={classNames("mx-validation-message", className)} bootstrapStyle="danger" role="alert" id={id}>
        {children}
    </Alert>
);

export const Alert = ({ className, bootstrapStyle, children, role, id }: AlertProps): ReactNode =>
    Children.count(children) > 0 ? (
        <div className={classNames(`alert alert-${bootstrapStyle}`, className)} role={role} id={id}>
            {children}
        </div>
    ) : null;

Alert.displayName = "Alert";
