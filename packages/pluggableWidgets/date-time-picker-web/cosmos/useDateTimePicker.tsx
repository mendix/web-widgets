import type { ActionValue, Option } from "mendix";
import { ReactElement, useEffect, useRef, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { DateTimePicker } from "../src/DateTimePicker";
import type { DateTimePickerContainerProps } from "../typings/DateTimePickerProps";

export const sampleDate = new Date(2026, 5, 15, 9, 30);
export const sampleEndDate = new Date(2026, 5, 19, 9, 30);

export type PickerSettings = Partial<Omit<DateTimePickerContainerProps, "dateAttribute" | "endDateAttribute">>;

/** The widget's properties with the values DateTimePicker.xml gives them. */
export const defaultProps: Omit<DateTimePickerContainerProps, "dateAttribute"> = {
    name: "dateTimePicker1",
    id: "dateTimePicker1",
    type: "date",
    dateFormat: "MM/dd/yyyy",
    timeFormat: "hh:mm a",
    dateTimeFormat: "MM/dd/yyyy hh:mm a",
    placeholder: dynamic.available("Pick a date"),
    validationType: "none",
    ariaRequired: true
};

export interface LogEntry {
    id: number;
    name: string;
    text: string;
}

export interface PickerOptions {
    start?: Date;
    end?: Date;
    readOnly?: boolean;
    validationMessage?: string;
}

const pad = (value: number): string => String(value).padStart(2, "0");

/** A date as the log shows it, in the browser's time zone. */
export const stamp = (date: Option<Date>): string =>
    date
        ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
        : "empty";

/**
 * The widget's props, with the actions it can run. The widget keeps the picked dates itself and reports them to its
 * On change action, so the log of the actions is where a pick shows up.
 */
export function useDateTimePicker(
    overrides: PickerSettings = {},
    { start, end, readOnly = false, validationMessage }: PickerOptions = {}
): { props: DateTimePickerContainerProps; log: LogEntry[] } {
    const [log, setLog] = useState<LogEntry[]>([]);
    const record = (name: string, text: string): void =>
        setLog(entries => [...entries, { id: entries.length, name, text }]);
    const action = (name: string): ActionValue => ({
        canExecute: true,
        isExecuting: false,
        execute: () => record(name, "ran")
    });
    const attribute = (value?: Date): DateTimePickerContainerProps["dateAttribute"] => {
        const builder = new EditableValueBuilder<Date>().withValue(value);
        return (readOnly ? builder.isReadOnly() : builder).build();
    };
    const onChange: DateTimePickerContainerProps["onChange"] = {
        canExecute: true,
        isExecuting: false,
        execute: dates =>
            record(
                "On change",
                dates?.endDate !== undefined
                    ? `${stamp(dates.startDate)} to ${stamp(dates.endDate)}`
                    : stamp(dates?.startDate)
            )
    };
    const props: DateTimePickerContainerProps = {
        ...defaultProps,
        dateAttribute: attribute(start),
        endDateAttribute: overrides.type === "range" ? attribute(end) : undefined,
        validationMessage: validationMessage ? dynamic.available(validationMessage) : undefined,
        onChange,
        onEnter: action("On enter"),
        onLeave: action("On leave"),
        ...overrides
    };
    return { props, log };
}

/**
 * A Mendix page labels the widget above it, as in a vertical form layout. The calendar is the widget's main visual,
 * so it opens on load by clicking the input, as a person would.
 */
export function PickerField({
    props,
    label = "Due date",
    open = true
}: {
    props: DateTimePickerContainerProps;
    label?: string | null;
    open?: boolean;
}): ReactElement {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open) {
            return;
        }
        let tries = 0;
        const timer = setInterval(() => {
            const input = hostRef.current?.querySelector<HTMLInputElement>(".widget-datetimepicker-input");
            if (input) {
                input.click();
                clearInterval(timer);
            } else if (++tries > 40) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, [open]);
    return (
        <div ref={hostRef} className="form-group">
            {label !== null && <label className="control-label">{label}</label>}
            <DateTimePicker {...props} />
        </div>
    );
}

export function ActionLog({ log }: { log: LogEntry[] }): ReactElement {
    return (
        <div className="dtp-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>
                            <strong>{entry.name}:</strong> {entry.text}
                        </li>
                    ))}
                </ol>
            ) : (
                <p>Nothing yet.</p>
            )}
        </div>
    );
}

/** One page: a note, the picker with its calendar open, and the actions it ran. */
export function Demo({
    hint,
    overrides,
    options,
    open = true,
    label,
    showLog = true
}: {
    hint?: string;
    overrides?: PickerSettings;
    options?: PickerOptions;
    open?: boolean;
    label?: string | null;
    showLog?: boolean;
}): ReactElement {
    const { props, log } = useDateTimePicker(overrides, options);
    return (
        <div className="dtp-demo">
            {hint && <p className="proto-idea">{hint}</p>}
            <PickerField props={props} open={open} label={label} />
            {showLog && <ActionLog log={log} />}
        </div>
    );
}
