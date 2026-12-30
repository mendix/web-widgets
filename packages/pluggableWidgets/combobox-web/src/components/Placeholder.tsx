import classNames from "classnames";
import { forwardRef, PropsWithChildren, ReactElement, Ref } from "react";
import { DownArrow } from "../assets/icons";

export function Placeholder(): ReactElement {
    return (
        <div className="form-control widget-combobox-placeholder">
            <div className="widget-combobox-placeholder-down-arrow">
                <DownArrow />
            </div>
        </div>
    );
}

export function NoOptionsPlaceholder(props: { children?: string }): ReactElement | null {
    // Blank text would still be reachable as an empty option by screen readers.
    if (!props.children?.trim()) {
        return null;
    }

    return (
        <li className="widget-combobox-item widget-combobox-no-options" role="option">
            {props.children}
        </li>
    );
}

interface InputPlaceholderProps extends PropsWithChildren {
    isEmpty: boolean;
    type?: "text" | "custom";
}
export const InputPlaceholder = forwardRef((props: InputPlaceholderProps, ref: Ref<HTMLDivElement>): ReactElement => {
    return (
        <div
            ref={ref}
            className={classNames(`widget-combobox-placeholder-${props.type ?? "text"}`, {
                "widget-combobox-placeholder-empty": props.isEmpty
            })}
        >
            {props.children}
        </div>
    );
});

InputPlaceholder.displayName = "InputPlaceholder";
