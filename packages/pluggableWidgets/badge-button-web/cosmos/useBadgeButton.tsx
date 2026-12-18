import { ActionValue, DynamicValue } from "mendix";
import { useCallback, useMemo, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { BadgeButtonContainerProps } from "../typings/BadgeButtonProps";

export interface LogEntry {
    id: number;
    text: string;
}

export type ActionKind = "none" | "runs" | "cannot-run" | "running";

export interface BadgeButtonOptions {
    id?: string;
    /** A string is an available text, a dynamic value lets a page show loading or unavailable. */
    label?: string | DynamicValue<string>;
    value?: string | DynamicValue<string>;
    className?: string;
    action?: ActionKind;
    tabIndex?: number;
}

const asDynamic = (text: string | DynamicValue<string> | undefined): DynamicValue<string> | undefined =>
    typeof text === "string" ? dynamic.available(text) : text;

/** The widget's props, with an On click action that writes to a log, as a Mendix action would run a microflow. */
export function useBadgeButton({
    id = "badgeButton1",
    label,
    value,
    className = "",
    action = "none",
    tabIndex
}: BadgeButtonOptions): { props: BadgeButtonContainerProps; log: LogEntry[] } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const run = useCallback(
        () => setLog(entries => [...entries, { id: entries.length + 1, text: `On click ran (${entries.length + 1})` }]),
        []
    );
    const onClickEvent: ActionValue | undefined = useMemo(
        () =>
            action === "none"
                ? undefined
                : { canExecute: action !== "cannot-run", isExecuting: action === "running", execute: run },
        [action, run]
    );
    return {
        props: {
            name: id,
            class: className,
            tabIndex,
            label: asDynamic(label),
            value: asDynamic(value),
            onClickEvent
        },
        log
    };
}
