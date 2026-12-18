import { Big } from "big.js";
import { ActionValue, EditableValue } from "mendix";
import { ReactElement, ReactNode, useId, useMemo, useRef, useState } from "react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import Slider from "../src/Slider";
import type { SliderContainerProps } from "../typings/SliderProps";

/** A number formatter that works like Mendix's: the widget asks it for the decimal places it needs. */
function numberFormatter(decimals = 0): EditableValue<Big>["formatter"] {
    return {
        type: "number",
        config: { groupDigits: false, decimalPrecision: decimals },
        format: (value?: Big) => value?.toFixed(decimals) ?? "",
        parse: () => ({ valid: false }),
        withConfig: (config: { decimalPrecision?: number }) => numberFormatter(config.decimalPrecision ?? decimals)
    } as unknown as EditableValue<Big>["formatter"];
}

/** The widget's properties with the values Slider.xml gives them. */
export const defaultProps: Omit<SliderContainerProps, "valueAttribute"> = {
    name: "slider1",
    id: "slider1",
    advanced: false,
    minValueType: "static",
    staticMinimumValue: new Big(0),
    maxValueType: "static",
    staticMaximumValue: new Big(100),
    stepSizeType: "static",
    stepValue: new Big(1),
    showTooltip: true,
    tooltipType: "value",
    tooltipAlwaysVisible: false,
    noOfMarkers: 2,
    decimalPlaces: 0,
    orientation: "horizontal",
    heightUnit: "percentage",
    height: 100
};

/** A number attribute for a minimum, a maximum or a step. */
export function numberAttribute(value: number): EditableValue<Big> {
    return new EditableValueBuilder<Big>().withValue(new Big(value)).withFormatter(numberFormatter()).build();
}

interface Attribute {
    value?: number;
    readOnly?: boolean;
    validation?: string;
    loading?: boolean;
}

export interface ChangeLogEntry {
    id: number;
    value: number;
}

/**
 * The widget's props, with an attribute that does what a Mendix one does: the widget calls setValue, and the value
 * comes back to it as a new object. `log` lists the runs of the On change action, with the value at that moment.
 */
export function useSlider(
    overrides: Partial<SliderContainerProps> = {},
    { value: initial = 40, readOnly = false, validation, loading = false }: Attribute = {}
): { props: SliderContainerProps; value: number; log: ChangeLogEntry[] } {
    const [value, setValue] = useState(initial);
    const [log, setLog] = useState<ChangeLogEntry[]>([]);
    const latestRef = useRef(value);
    latestRef.current = value;
    // The widget debounces On change by the identity of the action, so it must not change between renders.
    const onChange = useMemo<ActionValue>(
        () => ({
            canExecute: true,
            isExecuting: false,
            execute: () => setLog(entries => [...entries, { id: entries.length + 1, value: latestRef.current }])
        }),
        []
    );
    const id = `slider${useId().replace(/:/g, "")}`;
    const valueAttribute = useMemo(() => {
        const builder = new EditableValueBuilder<Big>()
            .withValue(new Big(value))
            .withFormatter(numberFormatter())
            .withValidation(validation);
        const attribute = (readOnly ? builder.isReadOnly() : builder).build();
        return {
            ...attribute,
            ...(loading && { status: "loading" as EditableValue<Big>["status"] }),
            setValue: (next?: Big) => setValue(next?.toNumber() ?? 0)
        };
    }, [value, readOnly, validation, loading]);
    return { props: { ...defaultProps, id, name: id, onChange, ...overrides, valueAttribute }, value, log };
}

/** The widget in a form field: a Mendix app puts the label around it, and the widget uses it for its aria-labelledby. */
export function Field({
    label,
    hint,
    id,
    vertical = false,
    height,
    children
}: {
    label: string;
    hint?: ReactNode;
    id: string;
    vertical?: boolean;
    height?: number;
    children: ReactNode;
}): ReactElement {
    return (
        <div className="proto-slider-field">
            <label className="proto-slider-label" id={`${id}-label`} htmlFor={id}>
                {label}
            </label>
            <div
                className={vertical ? "proto-slider-stage proto-slider-stage-vertical" : "proto-slider-stage"}
                style={vertical ? { height } : undefined}
            >
                {children}
            </div>
            {hint && <p className="proto-slider-hint">{hint}</p>}
        </div>
    );
}

export function AttributeValue({ value }: { value: number }): ReactElement {
    return (
        <output className="proto-slider-value">
            Value in the attribute: <strong>{value}</strong>
        </output>
    );
}

export function ChangeLog({ log }: { log: ChangeLogEntry[] }): ReactElement {
    return (
        <ol className="proto-slider-log" aria-label="Runs of the On change action">
            {log.length === 0 ? (
                <li style={{ listStyle: "none", marginLeft: -18 }}>On change has not run yet.</li>
            ) : null}
            {log.map(entry => (
                <li key={entry.id}>On change ran, the value was {entry.value}</li>
            ))}
        </ol>
    );
}

/** A slider in a field, with the value the attribute holds. */
export function Demo({
    label = "Quantity",
    hint,
    overrides,
    attribute,
    showValue = true,
    showLog = false,
    height = 240
}: {
    label?: string;
    hint?: ReactNode;
    overrides?: Partial<SliderContainerProps>;
    attribute?: Attribute;
    showValue?: boolean;
    showLog?: boolean;
    height?: number;
}): ReactElement {
    const { props, value, log } = useSlider(overrides, attribute);
    return (
        <>
            <Field label={label} hint={hint} id={props.id} vertical={props.orientation === "vertical"} height={height}>
                <Slider {...props} />
            </Field>
            {showValue && <AttributeValue value={value} />}
            {showLog && <ChangeLog log={log} />}
        </>
    );
}
