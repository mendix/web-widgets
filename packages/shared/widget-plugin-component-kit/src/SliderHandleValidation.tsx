import { forwardRef, HTMLAttributes, ReactElement, Ref } from "react";

interface ValidatedHandleProps extends HTMLAttributes<HTMLDivElement> {
    validationMessageId: string;
}

const ValidatedHandle = forwardRef<HTMLDivElement, ValidatedHandleProps>(function ValidatedHandle(
    { validationMessageId, "aria-describedby": describedBy, ...props },
    ref
) {
    return (
        <div
            {...props}
            ref={ref}
            aria-describedby={describedBy ? `${describedBy} ${validationMessageId}` : validationMessageId}
            aria-invalid
        />
    );
});

/**
 * Marks an rc-slider handle invalid and points it at its validation message.
 * Call it in `handleRender` on the handle node, before the node goes into a tooltip.
 * Returns the node unchanged when there is no message.
 *
 * rc-slider has no prop that reaches the handle element, and `@rc-component/tooltip`
 * replaces its child's `aria-describedby` with the tooltip id (or removes it while the
 * tooltip is closed). The returned handle adds the message id to whatever it receives.
 */
type Handle = ReactElement<HTMLAttributes<HTMLDivElement>>;

export function connectHandleToValidation(handle: Handle, validationMessageId: string | undefined): Handle {
    if (!validationMessageId) {
        return handle;
    }
    const { ref } = handle as unknown as { ref?: Ref<HTMLDivElement> };
    return <ValidatedHandle key={handle.key} {...handle.props} ref={ref} validationMessageId={validationMessageId} />;
}
