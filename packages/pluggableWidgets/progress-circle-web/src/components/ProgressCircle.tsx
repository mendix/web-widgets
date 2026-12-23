import classNames from "classnames";
import { CSSProperties, FunctionComponent, HTMLAttributes, ReactNode, useCallback, useEffect, useState } from "react";
import { Alert } from "@mendix/widget-plugin-component-kit/Alert";
import { calculatePercentage } from "../util";
import Circle from "./Circle/Circle";
import { ShapeOptions } from "./Circle/Types";

export interface ProgressCircleProps {
    class: string;
    style?: CSSProperties;
    currentValue: number;
    minValue: number;
    maxValue: number;
    onClick: (() => void) | undefined;
    label: ReactNode;
    allowValueAboveMax?: boolean;
    ariaLabel?: string;
    valueText?: string;
    isLoading?: boolean;
}

const defaultOptions: ShapeOptions = {
    duration: 800,
    // These default values are necessary so that progressbar.js at least renders anything, which we override with custom styling.
    // They also need to be equal to the largest size that we have available, since that will determine the size of the bounding box.
    strokeWidth: 16,
    trailWidth: 16
};

function getValuesErrorMessage(
    currentValue: number,
    minValue: number,
    maxValue: number,
    allowValueAboveMax: boolean
): string | null {
    if (maxValue < minValue) {
        return "Error in progress circle values: The maximum value is lower than the minimum value.";
    }
    if (currentValue < minValue) {
        return "Error in progress circle values: The progress value is lower than the minimum value.";
    }
    if (currentValue > maxValue && !allowValueAboveMax) {
        return "Error in progress circle values: The progress value is higher than the maximum value.";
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

export const ProgressCircle: FunctionComponent<ProgressCircleProps> = ({
    class: className,
    style,
    currentValue,
    minValue,
    maxValue,
    onClick,
    label,
    allowValueAboveMax = false,
    ariaLabel,
    valueText,
    isLoading = false
}) => {
    const [progressCircle, setProgressCircle] = useState<Circle>();
    const alertMessage = getValuesErrorMessage(currentValue, minValue, maxValue, allowValueAboveMax);
    const isOverflow = allowValueAboveMax && minValue < maxValue && currentValue > maxValue;

    const setProgressCircleElement = useCallback(
        (node: any) => {
            if (node !== null) {
                const circleElement = new Circle(node, defaultOptions);
                if (circleElement.path) {
                    circleElement.path.className.baseVal = "widget-progress-circle-path";
                }

                if (circleElement.trail) {
                    circleElement.trail.className.baseVal = "widget-progress-circle-trail-path";
                }

                setProgressCircle(circleElement);
            }
        },
        [setProgressCircle]
    );

    useEffect(() => {
        if (progressCircle) {
            const percentage = calculatePercentage(currentValue, minValue, maxValue);
            progressCircle.animate(percentage / 100);
        }
    }, [currentValue, minValue, maxValue, progressCircle]);

    useEffect(() => {
        return () => {
            progressCircle?.destroy();
        };
    }, [progressCircle]);

    return (
        <div
            className={classNames(
                "widget-progress-circle",
                "widget-progress-circle-primary",
                "widget-progress-circle-thickness-medium",
                { "widget-progress-circle-overflow": isOverflow },
                className
            )}
            style={style}
        >
            <Alert bootstrapStyle="danger" role="alert">
                {alertMessage}
            </Alert>
            <div
                className={classNames("h2", "progress-circle-label-container", {
                    "widget-progress-circle-clickable": !!onClick
                })}
                onClick={onClick}
                ref={setProgressCircleElement}
                role="progressbar"
                aria-label={ariaLabel}
                {...getValueAttributes(currentValue, minValue, maxValue, valueText, isLoading)}
            >
                <div className={classNames("progressbar-text")}>{label}</div>
            </div>
        </div>
    );
};
