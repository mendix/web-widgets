import classNames from "classnames";
import { Fragment, MouseEvent, ReactElement, version as reactVersion } from "react";
import { CaptionContent } from "../components/CaptionContent";

// The option carries the selected state, so its checkbox must be neither focusable nor exposed: aria-hidden alone
// leaves the input focusable, which still nests a control in the option. React 19 renders `inert` for `true`,
// React 18 only for a string.
const inertProps = (parseInt(reactVersion, 10) >= 19 ? { inert: true } : { inert: "" }) as { inert?: boolean };
export function ClearButton({ size = 14 }): ReactElement {
    return (
        <span className="widget-combobox-icon-container">
            <svg
                width={size}
                height={size}
                viewBox="0 0 32 32"
                className="widget-combobox-clear-button-icon"
                aria-hidden="true"
                focusable="false"
            >
                <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="currentColor"
                    d="M27.71 5.71004L26.29 4.29004L16 14.59L5.71004 4.29004L4.29004 5.71004L14.59 16L4.29004 26.29L5.71004 27.71L16 17.41L26.29 27.71L27.71 26.29L17.41 16L27.71 5.71004Z"
                />
            </svg>
        </span>
    );
}

export function DownArrow({ isOpen }: { isOpen?: boolean }): ReactElement {
    return (
        <span className="widget-combobox-icon-container">
            <svg
                className={classNames("widget-combobox-down-arrow-icon", "mx-icon-lined", "mx-icon-chevron-down", {
                    active: isOpen
                })}
                width="16"
                height="16"
                viewBox="0 0 32 32"
                aria-hidden="true"
                focusable="false"
            >
                <path d="M16 23.41L4.29004 11.71L5.71004 10.29L16 20.59L26.29 10.29L27.71 11.71L16 23.41Z" />
            </svg>
        </span>
    );
}

interface CheckboxProps {
    checked: boolean | undefined;
    id?: string;
    focusable?: boolean;
    onClick?: (e: MouseEvent<HTMLInputElement>) => void;
    ariaLabel?: string;
}

export function Checkbox({ checked, id, focusable, onClick, ariaLabel }: CheckboxProps): ReactElement {
    return (
        <Fragment>
            <span className="widget-combobox-icon-container">
                <input
                    type="checkbox"
                    tabIndex={focusable ? 0 : -1}
                    checked={checked}
                    id={id}
                    role="presentation"
                    aria-hidden
                    {...inertProps}
                    onClick={
                        onClick
                            ? onClick
                            : (e: MouseEvent<HTMLInputElement>) => {
                                  e.preventDefault();
                              }
                    }
                    onChange={() => {}}
                />
            </span>
            {ariaLabel ? <CaptionContent htmlFor={id}>{ariaLabel}</CaptionContent> : undefined}
        </Fragment>
    );
}
