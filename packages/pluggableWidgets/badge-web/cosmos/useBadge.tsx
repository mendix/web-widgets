import { ActionValue } from "mendix";
import { CSSProperties, useCallback, useMemo, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { BadgeContainerProps, TypeEnum } from "../typings/BadgeProps";

export interface LogEntry {
    id: number;
    text: string;
}

export interface BadgeOptions {
    type?: TypeEnum;
    /** The text of the Value property. `undefined` leaves the property without a value. */
    value?: string;
    status?: "available" | "loading" | "unavailable";
    className?: string;
    style?: CSSProperties;
    tabIndex?: number;
    /** `run` gives the widget an On click action that writes to the log, `blocked` one that cannot run. */
    action?: "none" | "run" | "blocked";
}

/** The widget's props, with an On click action that adds a line to `log` each time the widget runs it. */
export function useBadge({
    type = "badge",
    value = "Badge",
    status = "available",
    className = "",
    style,
    tabIndex,
    action = "none"
}: BadgeOptions = {}): { props: BadgeContainerProps; log: LogEntry[] } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const run = useCallback(
        () => setLog(entries => [...entries, { id: entries.length + 1, text: `On click ran (${entries.length + 1})` }]),
        []
    );
    const onClick: ActionValue | undefined = useMemo(
        () => (action === "none" ? undefined : { canExecute: action === "run", isExecuting: false, execute: run }),
        [action, run]
    );
    const text =
        status === "loading"
            ? dynamic.loading<string>()
            : status === "unavailable"
              ? dynamic.unavailable<string>()
              : dynamic.available(value);
    return {
        props: { name: "badge1", class: className, style, tabIndex, type, value: text, onClick },
        log
    };
}
