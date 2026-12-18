import { ActionValue } from "mendix";
import { useCallback, useMemo, useRef, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { ColorPickerContainerProps, FormatEnum, ModeEnum, TypeEnum } from "../typings/ColorPickerProps";

export interface LogEntry {
    id: number;
    text: string;
}

export const defaultInvalidMessage = "Invalid format, color value should be of format like :colors:";

const brand: Array<[number, number, number]> = [
    [38, 74, 229],
    [22, 170, 22],
    [205, 133, 1],
    [234, 51, 55],
    [37, 37, 67]
];

const hex = (value: number): string => value.toString(16).padStart(2, "0").toUpperCase();

/** A set of colours in the format the widget saves, with no spaces: the widget's own format check rejects them. */
export function palette(format: FormatEnum): string[] {
    return brand.map(([r, g, b]) =>
        format === "hex"
            ? `#${hex(r)}${hex(g)}${hex(b)}`
            : format === "rgb"
              ? `rgb(${r},${g},${b})`
              : `rgba(${r},${g},${b},1)`
    );
}

export function initialColor(format: FormatEnum): string {
    return palette(format)[0];
}

export interface ColorPickerOptions {
    id: string;
    value?: string;
    mode?: ModeEnum;
    type?: TypeEnum;
    format?: FormatEnum;
    advanced?: boolean;
    defaultColors?: string[];
    readOnly?: boolean;
    /** Gives the widget an On change action that writes to the log. */
    withAction?: boolean;
    invalidFormatMessage?: string;
}

/**
 * The widget's props with an attribute that does what a Mendix one does: the widget calls setValue, and the value
 * comes back to it as a new object. `log` lists the actions the widget ran and the value each one saw.
 */
export function useColorPicker({
    id,
    format = "hex",
    value = initialColor(format),
    mode = "popover",
    type = "sketch",
    advanced = true,
    defaultColors = [],
    readOnly = false,
    withAction = false,
    invalidFormatMessage = defaultInvalidMessage
}: ColorPickerOptions): { props: ColorPickerContainerProps; color: string; log: LogEntry[] } {
    const [color, setColor] = useState(value);
    const latestRef = useRef(value);
    const [log, setLog] = useState<LogEntry[]>([]);
    const colorAttribute = useMemo(() => {
        const builder = new EditableValueBuilder<string>().withValue(color);
        return {
            ...(readOnly ? builder.isReadOnly() : builder).build(),
            setValue: (next?: string) => {
                latestRef.current = next ?? "";
                setColor(next ?? "");
            }
        };
    }, [color, readOnly]);
    const run = useCallback(
        () =>
            setLog(entries => [
                ...entries,
                { id: entries.length + 1, text: `On change ran. The attribute held ${latestRef.current || "(empty)"}` }
            ]),
        []
    );
    const onChange: ActionValue | undefined = useMemo(
        () => (withAction ? { canExecute: true, isExecuting: false, execute: run } : undefined),
        [withAction, run]
    );
    const props: ColorPickerContainerProps = {
        name: id,
        id,
        tabIndex: 0,
        colorAttribute,
        advanced,
        mode,
        type,
        format,
        defaultColors: defaultColors.map(item => ({ color: item })),
        invalidFormatMessage: dynamic.available(invalidFormatMessage),
        onChange
    };
    return { props, color, log };
}
