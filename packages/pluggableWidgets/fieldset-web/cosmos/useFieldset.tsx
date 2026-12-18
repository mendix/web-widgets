import { CSSProperties, ReactNode } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type { FieldsetContainerProps } from "../typings/FieldsetProps";

export interface FieldsetOptions {
    /** The text of the Legend property. `undefined` leaves the property without a value. */
    legend?: string;
    /** `loading` and `unavailable` give the Legend property a value that has no text yet. */
    status?: "available" | "loading" | "unavailable";
    name?: string;
    className?: string;
    style?: CSSProperties;
    tabIndex?: number;
    content?: ReactNode;
}

/** The widget's props, as a Mendix app passes them. */
export function fieldsetProps({
    legend,
    status = "available",
    name = "fieldset1",
    className = "",
    style,
    tabIndex,
    content = null
}: FieldsetOptions = {}): FieldsetContainerProps {
    const text =
        status === "loading"
            ? dynamic.loading<string>()
            : status === "unavailable"
              ? dynamic.unavailable<string>()
              : legend === undefined
                ? undefined
                : dynamic.available(legend);
    return { name, class: className, style, tabIndex, legend: text, content };
}
