import { autoUpdate, flip, hide, shift, size, useDismiss, useFloating } from "@floating-ui/react";
import { ReactElement } from "react";

const VIEWPORT_PADDING = 8;

const middleware = [
    flip({ crossAxis: false, padding: VIEWPORT_PADDING }),
    shift({ padding: VIEWPORT_PADDING }),
    size({
        padding: VIEWPORT_PADDING,
        apply({ elements, availableHeight }) {
            elements.floating.style.maxHeight = `${availableHeight}px`;
        }
    }),
    hide()
];

export interface CaptionTooltipProps {
    id: string;
    text: string;
    anchor: HTMLElement;
    onDismiss(): void;
}

/** Shows the full text of the field. Mounted only while open, so a closed tooltip costs nothing. */
export function CaptionTooltip({ id, text, anchor, onDismiss }: CaptionTooltipProps): ReactElement {
    const { refs, floatingStyles, context, isPositioned, middlewareData } = useFloating({
        open: true,
        onOpenChange: onDismiss,
        elements: { reference: anchor },
        placement: "top-start",
        strategy: "fixed",
        middleware,
        whileElementsMounted: autoUpdate
    });
    // Capture, so that a parent that stops the key (a grid cell, a popup) doesn't keep the tooltip open.
    useDismiss(context, { outsidePress: false, bubbles: { escapeKey: true }, capture: { escapeKey: true } });
    const isVisible = isPositioned && !middlewareData.hide?.referenceHidden;

    return (
        <div
            ref={refs.setFloating}
            id={id}
            role="tooltip"
            className="widget-combobox-tooltip"
            style={{ ...floatingStyles, visibility: isVisible ? undefined : "hidden" }}
            data-overlay-content
        >
            <div className="widget-combobox-tooltip-text">{text}</div>
        </div>
    );
}
