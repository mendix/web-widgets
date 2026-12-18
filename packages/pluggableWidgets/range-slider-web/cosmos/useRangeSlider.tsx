import { Big } from "big.js";
import { ActionValue, EditableValue } from "mendix";
import { ReactElement, useMemo, useRef, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { RangeSliderContainerProps } from "../typings/RangeSliderProps";

/** A number formatter that follows `decimalPrecision`, as the Mendix client's does. */
function numberFormatter(decimalPrecision = 0): EditableValue<Big>["formatter"] {
    const formatter = {
        type: "number",
        config: { groupDigits: false, decimalPrecision },
        format: (value?: Big) => value?.toFixed(decimalPrecision) ?? "",
        parse: () => ({ valid: false }),
        withConfig: (config: { decimalPrecision?: number }) => numberFormatter(config.decimalPrecision ?? 0)
    };
    return formatter as unknown as EditableValue<Big>["formatter"];
}

/** The widget's properties with the values RangeSlider.xml gives them. */
export const defaultProps: Omit<RangeSliderContainerProps, "lowerBoundAttribute" | "upperBoundAttribute"> = {
    name: "rangeSlider1",
    id: "rangeSlider1",
    advanced: false,
    minValueType: "static",
    staticMinimumValue: new Big(0),
    maxValueType: "static",
    staticMaximumValue: new Big(100),
    stepSizeType: "static",
    stepValue: new Big(1),
    showTooltip: true,
    tooltipTypeLower: "value",
    tooltipTypeUpper: "value",
    tooltipAlwaysVisible: false,
    tooltipLower: dynamic.available("Lowest price"),
    tooltipUpper: dynamic.available("Highest price"),
    noOfMarkers: 1,
    decimalPlaces: 0,
    orientation: "horizontal",
    heightUnit: "percentage",
    height: 100
};

export interface Options {
    lower?: number;
    upper?: number;
    readOnly?: boolean;
    loading?: boolean;
    /** Validation messages the Mendix client reports for each attribute. */
    lowerValidation?: string;
    upperValidation?: string;
    /** What the min, max and step attributes and expressions hold when the widget takes its limits from them. */
    limits?: { min: number; max: number; step: number };
}

/**
 * The widget's props, with two attributes that do what Mendix ones do: the widget calls setValue, and the value comes
 * back to it as a new object. `lower` and `upper` are what the widget has written.
 */
export function useRangeSlider(
    overrides: Partial<RangeSliderContainerProps> = {},
    {
        lower: initialLower = 25,
        upper: initialUpper = 75,
        readOnly = false,
        loading = false,
        lowerValidation,
        upperValidation,
        limits = { min: 0, max: 100, step: 1 }
    }: Options = {}
): { props: RangeSliderContainerProps; lower: number; upper: number } {
    const [lower, setLower] = useState(initialLower);
    const [upper, setUpper] = useState(initialUpper);
    const decimalPlaces = overrides.decimalPlaces ?? defaultProps.decimalPlaces;

    const bound = (value: number, setValue: (next: number) => void, validation?: string): EditableValue<Big> => {
        let builder = new EditableValueBuilder<Big>()
            .withValue(new Big(value))
            .withFormatter(numberFormatter(decimalPlaces))
            .withValidation(validation);
        if (loading) {
            builder = builder.isLoading();
        } else if (readOnly) {
            builder = builder.isReadOnly();
        }
        return { ...builder.build(), setValue: (next?: Big) => setValue(next?.toNumber() ?? 0) };
    };
    const lowerBoundAttribute = useMemo(
        () => bound(lower, setLower, lowerValidation),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `bound` only reads these values
        [lower, readOnly, loading, lowerValidation, decimalPlaces]
    );
    const upperBoundAttribute = useMemo(
        () => bound(upper, setUpper, upperValidation),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `bound` only reads these values
        [upper, readOnly, loading, upperValidation, decimalPlaces]
    );

    const limit = (value: number): EditableValue<Big> =>
        new EditableValueBuilder<Big>().withValue(new Big(value)).withFormatter(numberFormatter(0)).build();
    return {
        props: {
            ...defaultProps,
            minAttribute: limit(limits.min),
            maxAttribute: limit(limits.max),
            stepAttribute: limit(limits.step),
            expressionMinimumValue: dynamic.available(new Big(limits.min)),
            expressionMaximumValue: dynamic.available(new Big(limits.max)),
            expressionStepSize: dynamic.available(new Big(limits.step)),
            ...overrides,
            lowerBoundAttribute,
            upperBoundAttribute
        },
        lower,
        upper
    };
}

/**
 * An action the widget runs, and the list of what it ran. The same action object comes back for the same name, as the
 * Mendix client keeps one while nothing about the action changes: the widget starts its pause per action object.
 */
export function useActionLog(): {
    log: Array<{ id: number; name: string }>;
    action: (name: string) => ActionValue;
} {
    const [log, setLog] = useState<Array<{ id: number; name: string }>>([]);
    const actionsRef = useRef(new Map<string, ActionValue>());
    return {
        log,
        action: name => {
            if (!actionsRef.current.has(name)) {
                actionsRef.current.set(name, {
                    canExecute: true,
                    isExecuting: false,
                    execute: () => setLog(entries => [...entries, { id: entries.length, name }])
                });
            }
            return actionsRef.current.get(name)!;
        }
    };
}

export function Readout({ lower, upper }: { lower: number; upper: number }): ReactElement {
    return (
        <p className="proto-readout" aria-live="polite">
            <span>
                Lower value in the attribute: <strong data-testid="lower">{lower}</strong>
            </span>
            <span>
                Upper value in the attribute: <strong data-testid="upper">{upper}</strong>
            </span>
        </p>
    );
}
