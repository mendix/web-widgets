import { Big } from "big.js";
import { ActionValue, EditableValue } from "mendix";
import { useCallback, useMemo, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { ProgressCircleContainerProps } from "../typings/ProgressCircleProps";

/** The widget's properties with the values ProgressCircle.xml gives them. */
export const defaultProps: ProgressCircleContainerProps = {
    name: "progressCircle1",
    class: "",
    type: "static",
    staticCurrentValue: 50,
    staticMinValue: 0,
    staticMaxValue: 100,
    allowValueAboveMax: false,
    showLabel: false,
    labelType: "text"
};

export interface LogEntry {
    id: number;
    text: string;
}

export type ClickAction = "none" | "runs";

type AttributeStatus = "available" | "loading" | "unavailable";

/** A number attribute, as the Mendix client delivers it: a built value never changes. */
export function numberAttribute(value: number | undefined, status: AttributeStatus = "available"): EditableValue<Big> {
    const builder = new EditableValueBuilder<Big>().withValue(value === undefined ? undefined : new Big(value));
    const attribute = (status === "loading" ? builder.isLoading() : builder).build();
    return status === "unavailable"
        ? { ...attribute, status: "unavailable" as EditableValue<Big>["status"], value: undefined }
        : attribute;
}

/** A number the widget gets from an expression. */
export const numberExpression = (value: number): ProgressCircleContainerProps["expressionCurrentValue"] =>
    dynamic.available(new Big(value));

/**
 * The widget's props with an On click action that writes to a log, as a Mendix action would run a microflow.
 * The action keeps its identity between renders, as the client does for an unchanged action.
 */
export function useProgressCircle(
    overrides: Partial<ProgressCircleContainerProps> = {},
    action: ClickAction = "none"
): { props: ProgressCircleContainerProps; log: LogEntry[] } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const run = useCallback(
        () => setLog(entries => [...entries, { id: entries.length + 1, text: `On click ran (${entries.length + 1})` }]),
        []
    );
    const onClick: ActionValue | undefined = useMemo(
        () => (action === "none" ? undefined : { canExecute: true, isExecuting: false, execute: run }),
        [action, run]
    );
    return { props: { ...defaultProps, ...overrides, onClick }, log };
}
