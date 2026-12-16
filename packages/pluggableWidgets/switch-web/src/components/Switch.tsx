import classNames from "classnames";
import { KeyboardEvent, MouseEvent, ReactElement } from "react";
import { getValidationErrorId, ValidationAlert } from "@mendix/widget-plugin-component-kit/Alert";
import { SwitchContainerProps } from "../../typings/SwitchProps";

export interface SwitchProps extends Pick<SwitchContainerProps, "id" | "tabIndex"> {
    onClick?: (event: MouseEvent<HTMLDivElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
    isChecked: boolean;
    editable: boolean;
    validation: string | undefined;
}

export default function Switch(props: SwitchProps): ReactElement {
    const validationMessageId = getValidationErrorId(props.id);
    return (
        <div className="widget-switch">
            <input
                type="checkbox"
                id={props.id}
                onClick={props.onClick}
                checked={props.isChecked}
                aria-checked={props.isChecked}
                readOnly
                className="sr-only"
                disabled={!props.editable}
                tabIndex={-1}
                aria-hidden="true"
            />
            <div
                className={classNames("widget-switch-btn-wrapper", "widget-switch-btn-wrapper-default", {
                    checked: props.isChecked,
                    disabled: !props.editable,
                    "un-checked": !props.isChecked
                })}
                onClick={props.onClick}
                onKeyDown={props.onKeyDown}
                tabIndex={props.tabIndex ?? 0}
                role="switch"
                aria-checked={props.isChecked}
                aria-labelledby={`${props.id}-label`}
                aria-disabled={!props.editable}
                aria-describedby={props.validation ? validationMessageId : undefined}
                aria-invalid={props.validation ? true : undefined}
            >
                <div
                    className={classNames("widget-switch-btn", {
                        left: !props.isChecked,
                        right: props.isChecked
                    })}
                />
            </div>
            <ValidationAlert id={validationMessageId}>{props.validation}</ValidationAlert>
        </div>
    );
}
