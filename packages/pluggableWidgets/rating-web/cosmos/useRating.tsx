import { Big } from "big.js";
import { ActionValue, DynamicValue, WebIcon } from "mendix";
import { useCallback, useMemo, useRef, useState } from "react";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { StarRatingContainerProps } from "../typings/StarRatingProps";

export interface LogEntry {
    id: number;
    text: string;
}

export type IconKind = "default" | "hearts" | "thumbs" | "images";

const circle = (fill: string, stroke: string): string =>
    `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="${fill}" stroke="${stroke}" stroke-width="2"/></svg>`
    )}`;

const full: Record<Exclude<IconKind, "default">, WebIcon> = {
    hearts: { type: "glyph", iconClass: "glyphicon-heart" },
    thumbs: { type: "glyph", iconClass: "glyphicon-thumbs-up" },
    images: { type: "image", iconUrl: circle("#ffa611", "#c77f00") }
};

const empty: Record<Exclude<IconKind, "default">, WebIcon> = {
    hearts: { type: "glyph", iconClass: "glyphicon-heart-empty" },
    thumbs: { type: "glyph", iconClass: "glyphicon-thumbs-down" },
    images: { type: "image", iconUrl: circle("#ffffff", "#b8bac0") }
};

/** A Mendix app gives the widget no icon when none is chosen, and the widget draws its own star. */
function iconValue(kind: IconKind, isEmpty: boolean): DynamicValue<WebIcon> | undefined {
    return kind === "default" ? undefined : dynamic.available((isEmpty ? empty : full)[kind]);
}

export interface RatingOptions {
    id: string;
    value?: number;
    maximumStars?: number;
    animation?: boolean;
    icon?: IconKind;
    emptyIcon?: IconKind;
    readOnly?: boolean;
    /** Gives the widget an On change action that writes to the log. */
    withAction?: boolean;
    status?: "available" | "loading" | "unavailable";
}

/**
 * The widget's props with an attribute that does what a Mendix one does: the widget calls setValue, and the value
 * comes back to it as a new object. `log` lists the actions the widget ran.
 */
export function useRating({
    id,
    value = 0,
    maximumStars = 5,
    animation = true,
    icon = "default",
    emptyIcon = "default",
    readOnly = false,
    withAction = false,
    status = "available"
}: RatingOptions): { props: StarRatingContainerProps; value: number; log: LogEntry[] } {
    const [current, setCurrent] = useState(value);
    const [log, setLog] = useState<LogEntry[]>([]);
    const lastSetRef = useRef(value);
    const rateAttribute = useMemo(() => {
        let builder = new EditableValueBuilder<Big>().withValue(new Big(current));
        builder = readOnly ? builder.isReadOnly() : builder;
        builder =
            status === "loading" ? builder.isLoading() : status === "unavailable" ? builder.isUnavailable() : builder;
        return {
            ...builder.build(),
            setValue: (next?: Big) => {
                lastSetRef.current = next ? next.toNumber() : 0;
                setCurrent(lastSetRef.current);
            }
        };
    }, [current, readOnly, status]);
    const run = useCallback(
        () =>
            setLog(entries => [
                ...entries,
                { id: entries.length + 1, text: `On change ran: the rating is now ${lastSetRef.current}` }
            ]),
        []
    );
    const onChange: ActionValue | undefined = useMemo(
        () => (withAction ? { canExecute: true, isExecuting: false, execute: run } : undefined),
        [withAction, run]
    );
    return {
        props: {
            name: id,
            class: "",
            tabIndex: 0,
            rateAttribute,
            icon: iconValue(icon, false),
            emptyIcon: iconValue(emptyIcon, true),
            maximumStars,
            animation,
            onChange
        },
        value: current,
        log
    };
}
