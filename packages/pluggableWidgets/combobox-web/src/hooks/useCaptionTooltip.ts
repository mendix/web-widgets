import {
    FocusEvent,
    InputHTMLAttributes,
    MouseEvent,
    Ref,
    RefObject,
    useCallback,
    useEffect,
    useRef,
    useState
} from "react";
import { CaptionTooltipProps } from "../components/CaptionTooltip";

const HOVER_DELAY = 300;

type Trigger = "hover" | "focus";

interface OpenTooltip {
    text: string;
    anchor: HTMLElement;
    triggers: Trigger[];
}

interface CaptionTooltipOptions {
    id: string;
    /** The plain text shown in the field; undefined or empty when the field shows something else. */
    text: string | undefined;
    isMenuOpen: boolean;
}

export interface CaptionTooltipControl {
    /** Goes on the element that cuts off the text. */
    captionRef: RefObject<HTMLDivElement | null>;
    /** Undefined while the tooltip is closed. */
    tooltip: CaptionTooltipProps | undefined;
    /** For the outermost element: in read-only mode everything inside it ignores the mouse. */
    getRootProps(): {
        ref: Ref<HTMLDivElement>;
        onMouseEnter(e: MouseEvent): void;
        onMouseLeave(): void;
        onMouseDown(e: MouseEvent): void;
    };
    /** Adds the focus handlers and the description to the props of the input. */
    getInputProps<T extends InputHTMLAttributes<HTMLInputElement>>(inputProps: T): T;
}

/** Compares sub-pixel widths: `scrollWidth` is rounded and misses an ellipsis caused by a fraction of a pixel. */
function isCutOff(element: HTMLElement): boolean {
    const text = element.ownerDocument.createRange();
    text.selectNodeContents(element);
    return text.getBoundingClientRect().width > element.getBoundingClientRect().width;
}

/**
 * The menu and the tooltip are children of the root but lie outside its box. When one opens under a
 * mouse that isn't moving, the browser reports that the mouse entered the root.
 */
function isOverOwnBox({ currentTarget, clientX, clientY }: MouseEvent): boolean {
    const box = currentTarget.getBoundingClientRect();
    return clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom;
}

/**
 * Decides when the full text of the field is shown in a tooltip. The text is measured only when the
 * mouse or keyboard focus arrives, so an idle combobox does no work.
 */
export function useCaptionTooltip({ id, text, isMenuOpen }: CaptionTooltipOptions): CaptionTooltipControl {
    const [open, setOpen] = useState<OpenTooltip>();
    const rootRef = useRef<HTMLDivElement>(null);
    const captionRef = useRef<HTMLDivElement>(null);
    const hoverTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
    const isMousePressedRef = useRef(false);
    const textRef = useRef(text);
    textRef.current = text;

    if (open && (isMenuOpen || open.text !== text)) {
        setOpen(undefined);
    }

    const show = useCallback((trigger: Trigger) => {
        const text = textRef.current;
        const anchor = rootRef.current;
        if (!text || !anchor || !captionRef.current || !isCutOff(captionRef.current)) {
            return;
        }
        setOpen(current => ({ text, anchor, triggers: [...(current?.triggers ?? []), trigger] }));
    }, []);

    const release = useCallback((trigger: Trigger) => {
        setOpen(current => {
            const triggers = current?.triggers.filter(other => other !== trigger);
            return current && triggers?.length ? { ...current, triggers } : undefined;
        });
    }, []);

    const dismiss = useCallback(() => {
        clearTimeout(hoverTimerRef.current);
        setOpen(undefined);
    }, []);

    useEffect(() => () => clearTimeout(hoverTimerRef.current), []);

    const tooltipId = `${id}-caption-tooltip`;

    return {
        captionRef,
        tooltip: open && { id: tooltipId, text: open.text, anchor: open.anchor, onDismiss: dismiss },
        getRootProps: () => ({
            ref: rootRef,
            onMouseEnter: e => {
                if (isOverOwnBox(e)) {
                    hoverTimerRef.current = setTimeout(() => show("hover"), HOVER_DELAY);
                }
            },
            onMouseLeave: () => {
                clearTimeout(hoverTimerRef.current);
                release("hover");
            },
            onMouseDown: e => {
                dismiss();
                isMousePressedRef.current = true;
                // The click comes after mouseup and can still move focus to the input.
                e.currentTarget.ownerDocument.addEventListener(
                    "mouseup",
                    () => setTimeout(() => (isMousePressedRef.current = false)),
                    { once: true }
                );
            }
        }),
        getInputProps: inputProps => ({
            ...inputProps,
            "aria-describedby":
                [inputProps["aria-describedby"], open && tooltipId].filter(Boolean).join(" ") || undefined,
            onFocus: (e: FocusEvent<HTMLInputElement>) => {
                inputProps.onFocus?.(e);
                if (!isMousePressedRef.current) {
                    show("focus");
                }
            },
            onBlur: (e: FocusEvent<HTMLInputElement>) => {
                inputProps.onBlur?.(e);
                release("focus");
            }
        })
    };
}
