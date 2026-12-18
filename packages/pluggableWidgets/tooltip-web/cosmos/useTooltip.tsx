import { ReactElement, ReactNode } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type {
    ArrowPositionEnum,
    OpenOnEnum,
    RenderMethodEnum,
    TooltipContainerProps,
    TooltipPositionEnum
} from "../typings/TooltipProps";

export interface TooltipOptions {
    renderMethod?: RenderMethodEnum;
    /** The Tooltip text of the Text render method. */
    text?: string;
    /** `loading` and `unavailable` give the text no value yet, as a text template that is still loading has. */
    textStatus?: "available" | "loading" | "unavailable";
    /** The widgets of the Custom render method. */
    content?: ReactNode;
    tooltipPosition?: TooltipPositionEnum;
    arrowPosition?: ArrowPositionEnum;
    openOn?: OpenOnEnum;
    trigger?: ReactNode;
    tabIndex?: number;
}

export const triggerLabel: Record<OpenOnEnum, string> = {
    hoverFocus: "Hover or focus me",
    hover: "Hover over me",
    click: "Click me"
};

export function defaultTrigger(openOn: OpenOnEnum): ReactElement {
    return (
        <button type="button" className="btn btn-default">
            {triggerLabel[openOn]}
        </button>
    );
}

/** The widget's props: the trigger is a button unless a page passes another one. */
export function tooltipProps({
    renderMethod = "text",
    text = "Saves your changes",
    textStatus = "available",
    content,
    tooltipPosition = "top",
    arrowPosition = "none",
    openOn = "hoverFocus",
    trigger,
    tabIndex
}: TooltipOptions = {}): TooltipContainerProps {
    return {
        name: "tooltip1",
        class: "",
        tabIndex,
        trigger: trigger ?? defaultTrigger(openOn),
        renderMethod,
        htmlMessage: content,
        textMessage:
            textStatus === "loading"
                ? dynamic.loading<string>()
                : textStatus === "unavailable"
                  ? dynamic.unavailable<string>()
                  : dynamic.available(text),
        tooltipPosition,
        arrowPosition,
        openOn
    };
}
