import { Big } from "big.js";
import { ActionValue } from "mendix";
import { CSSProperties, ReactNode, useCallback, useMemo, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { LabelTypeEnum, ProgressBarContainerProps, TypeEnum } from "../typings/ProgressBarProps";

export interface LogEntry {
    id: number;
    text: string;
}

export interface Values {
    current: number;
    min: number;
    max: number;
}

export const defaultValues: Values = { current: 50, min: 0, max: 100 };

export interface ProgressBarOptions {
    /** How the values reach the widget: typed in, from an attribute, or from an expression. */
    type?: TypeEnum;
    values?: Values;
    showLabel?: boolean;
    labelType?: LabelTypeEnum;
    labelText?: string;
    customLabel?: ReactNode;
    /** `run` gives the widget an On click action that writes to the log. */
    action?: "none" | "run";
    className?: string;
    style?: CSSProperties;
    tabIndex?: number;
}

const attribute = (value: number): ProgressBarContainerProps["dynamicCurrentValue"] =>
    new EditableValueBuilder<Big>().withValue(new Big(value)).build();

/** The widget's props, with an On click action that adds a line to `log` each time the widget runs it. */
export function useProgressBar({
    type = "static",
    values = defaultValues,
    showLabel = false,
    labelType = "text",
    labelText = "Uploading",
    customLabel,
    action = "none",
    className = "",
    style,
    tabIndex
}: ProgressBarOptions = {}): { props: ProgressBarContainerProps; log: LogEntry[] } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const run = useCallback(
        () => setLog(entries => [...entries, { id: entries.length + 1, text: `On click ran (${entries.length + 1})` }]),
        []
    );
    const onClick: ActionValue | undefined = useMemo(
        () => (action === "none" ? undefined : { canExecute: true, isExecuting: false, execute: run }),
        [action, run]
    );
    // The widget reads the set that `type` names, so each one carries the same numbers.
    const props: ProgressBarContainerProps = {
        name: "progressBar1",
        class: className,
        style,
        tabIndex,
        type,
        staticCurrentValue: values.current,
        staticMinValue: values.min,
        staticMaxValue: values.max,
        dynamicCurrentValue: attribute(values.current),
        dynamicMinValue: attribute(values.min),
        dynamicMaxValue: attribute(values.max),
        expressionCurrentValue: dynamic.available(new Big(values.current)),
        expressionMinValue: dynamic.available(new Big(values.min)),
        expressionMaxValue: dynamic.available(new Big(values.max)),
        onClick,
        showLabel,
        labelType,
        labelText: dynamic.available(labelText),
        customLabel
    };
    return { props, log };
}
