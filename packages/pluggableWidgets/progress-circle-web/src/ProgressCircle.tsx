import { FunctionComponent, useCallback } from "react";
import { ProgressCircle as ProgressCircleComponent } from "./components/ProgressCircle";
import { defaultValues, ProgressCircleValues } from "./progressCircleValues";
import { calculatePercentage } from "./util";
import { ProgressCircleContainerProps } from "../typings/ProgressCircleProps";

export const ProgressCircle: FunctionComponent<ProgressCircleContainerProps> = props => {
    function getProgressCircleValues(): ProgressCircleValues {
        switch (props.type) {
            case "dynamic":
                return {
                    currentValue: Number(props.dynamicCurrentValue?.value ?? 0),
                    minValue: Number(props.dynamicMinValue?.value ?? defaultValues.minValue),
                    maxValue: Number(props.dynamicMaxValue?.value ?? defaultValues.maxValue)
                };
            case "expression":
                return {
                    currentValue: Number(props.expressionCurrentValue?.value ?? 0),
                    minValue: Number(props.expressionMinValue?.value ?? defaultValues.minValue),
                    maxValue: Number(props.expressionMaxValue?.value ?? defaultValues.maxValue)
                };
            case "static":
                // Default values here are handled by the `ProgressBar.xml`.
                return {
                    currentValue: props.staticCurrentValue,
                    minValue: props.staticMinValue,
                    maxValue: props.staticMaxValue
                };
        }
    }

    const onClick = useCallback(() => props.onClick?.execute(), [props.onClick]);
    const { currentValue, minValue, maxValue } = getProgressCircleValues();
    const label = props.showLabel
        ? props.labelType === "custom"
            ? props.customLabel
            : props.labelType === "percentage"
              ? `${calculatePercentage(currentValue, minValue, maxValue, props.allowValueAboveMax)}%`
              : props.labelText?.value
        : null;
    const currentValueSource =
        props.type === "dynamic"
            ? props.dynamicCurrentValue
            : props.type === "expression"
              ? props.expressionCurrentValue
              : undefined;

    return (
        <ProgressCircleComponent
            class={props.class}
            style={props.style}
            currentValue={currentValue}
            minValue={minValue}
            maxValue={maxValue}
            onClick={props.onClick ? onClick : undefined}
            allowValueAboveMax={props.allowValueAboveMax}
            label={label}
            ariaLabel={props.ariaLabel?.value || undefined}
            valueText={typeof label === "string" && label ? label : undefined}
            isLoading={currentValueSource?.status === "loading"}
        />
    );
};
