import { ActionValue } from "mendix";
import { useCallback, useMemo, useState } from "react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { SwitchContainerProps } from "../typings/SwitchProps";

export interface LogEntry {
    id: number;
    text: string;
}

export interface SwitchOptions {
    id: string;
    value?: boolean;
    readOnly?: boolean;
    validation?: string;
    /** Gives the widget an On change action that writes to the log. */
    withAction?: boolean;
    status?: "available" | "loading" | "unavailable";
}

/**
 * The widget's props with an attribute that does what a Mendix one does: the widget calls setValue, and the value
 * comes back to it as a new object. `log` lists the actions the widget ran.
 */
export function useSwitch({
    id,
    value = false,
    readOnly = false,
    validation,
    withAction = false,
    status = "available"
}: SwitchOptions): {
    props: SwitchContainerProps;
    checked: boolean;
    log: LogEntry[];
} {
    const [checked, setChecked] = useState(value);
    const [log, setLog] = useState<LogEntry[]>([]);
    const booleanAttribute = useMemo(() => {
        let builder = new EditableValueBuilder<boolean>().withValue(checked).withValidation(validation);
        builder = readOnly ? builder.isReadOnly() : builder;
        builder =
            status === "loading" ? builder.isLoading() : status === "unavailable" ? builder.isUnavailable() : builder;
        return { ...builder.build(), setValue: (next?: boolean) => setChecked(Boolean(next)) };
    }, [checked, readOnly, validation, status]);
    const run = useCallback(
        () =>
            setLog(entries => [
                ...entries,
                { id: entries.length + 1, text: `On change ran: switched ${checked ? "off" : "on"}` }
            ]),
        [checked]
    );
    const action: ActionValue | undefined = useMemo(
        () => (withAction ? { canExecute: true, isExecuting: false, execute: run } : undefined),
        [withAction, run]
    );
    return { props: { name: id, id, booleanAttribute, action }, checked, log };
}
