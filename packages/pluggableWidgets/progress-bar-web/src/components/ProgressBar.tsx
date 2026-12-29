import classNames from "classnames";
import { CSSProperties, HTMLAttributes, ReactElement, ReactNode } from "react";
import { Alert } from "@mendix/widget-plugin-component-kit/Alert";
import { calculatePercentage } from "../util";

export interface ProgressBarProps {
    class: string;
    style?: CSSProperties;
    currentValue: number;
    minValue: number;
    maxValue: number;
    onClick: (() => void) | undefined;
    label: ReactNode;
    ariaLabel?: string;
    valueText?: string;
    isLoading?: boolean;
}

function getValuesErrorMessage(currentValue: number, minValue: number, maxValue: number): string | null {
    if (maxValue < minValue) {
        return "Error in progress bar values: The maximum value is lower than the minimum value.";
    }
    if (currentValue < minValue) {
        return "Error in progress bar values: The progress value is lower than the minimum value.";
    }
    if (currentValue > maxValue) {
        return "Error in progress bar values: The progress value is higher than the maximum value.";
    }
    return null;
}

function getValueAttributes(
    currentValue: number,
    minValue: number,
    maxValue: number,
    valueText: string | undefined,
    isLoading: boolean
): HTMLAttributes<HTMLDivElement> {
    if (maxValue < minValue) {
        return {};
    }
    const range = { "aria-valuemin": minValue, "aria-valuemax": maxValue };
    if (isLoading) {
        return range;
    }
    return {
        ...range,
        "aria-valuenow": Math.min(Math.max(currentValue, minValue), maxValue),
        "aria-valuetext": valueText
    };
}

export function ProgressBar({
    class: className,
    style,
    minValue,
    maxValue,
    onClick,
    currentValue,
    label,
    ariaLabel,
    valueText,
    isLoading = false
}: ProgressBarProps): ReactElement {
    const errorMessage = getValuesErrorMessage(currentValue, minValue, maxValue);
    const percentage = calculatePercentage(currentValue, minValue, maxValue);
    return (
        <div
            className={classNames("widget-progress-bar", "progress-bar-medium", "progress-bar-primary", className)}
            style={style}
        >
            <div
                className={classNames("progress", {
                    "widget-progress-bar-alert": maxValue < 1,
                    "widget-progress-bar-clickable": !!onClick
                })}
                onClick={onClick}
                role="progressbar"
                aria-label={ariaLabel}
                {...getValueAttributes(currentValue, minValue, maxValue, valueText, isLoading)}
            >
                <div
                    className={classNames("progress-bar")}
                    title={typeof label === "string" ? label : undefined}
                    style={{ width: `${percentage}%` }}
                >
                    {label}
                </div>
            </div>
            {errorMessage ? (
                <Alert bootstrapStyle="danger" className="widget-progress-bar">
                    {errorMessage}
                </Alert>
            ) : null}
        </div>
    );
}
