import { ReactElement, ReactNode, RefObject, useEffect, useRef, useState } from "react";
import Tooltip from "../src/Tooltip";
import type { OpenOnEnum, TooltipContainerProps } from "../typings/TooltipProps";

const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]";

/** Opens the tooltip the way a person would: the pointer enters the trigger, the trigger gets focus or a click. */
function openLikeAPerson(host: HTMLElement, openOn: OpenOnEnum): void {
    const reference = host.querySelector<HTMLElement>(".widget-tooltip-trigger");
    if (!reference) {
        return;
    }
    const target = reference.querySelector<HTMLElement>(FOCUSABLE) ?? reference;
    if (openOn === "click") {
        target.click();
    } else if (openOn === "hover") {
        reference.dispatchEvent(new MouseEvent("mouseenter"));
    } else {
        target.focus();
    }
}

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

export function RichContent(): ReactElement {
    return (
        <div className="tooltip-rich">
            <strong>Delivery</strong>
            <span>Arrives on Thursday. Free over € 50.</span>
            <button type="button" className="btn btn-primary btn-sm">
                Track order
            </button>
        </div>
    );
}

export function InfoIcon({ label }: { label: string }): ReactElement {
    return (
        <span className="tooltip-info" role="button" tabIndex={0} aria-label={label}>
            i
        </span>
    );
}

interface Readout {
    open: boolean;
    content?: { id: string; hidden: boolean };
    describedBy: string;
}

function read(host: HTMLElement): Readout {
    const content = host.querySelector<HTMLElement>("[role=tooltip]");
    const described = Array.from(host.querySelectorAll(".widget-tooltip-trigger [aria-describedby]"))
        .map(element => `${element.tagName.toLowerCase()} → ${element.getAttribute("aria-describedby")}`)
        .join(", ");
    return {
        open: !!host.querySelector(".widget-tooltip-content"),
        content: content ? { id: content.id, hidden: content.hidden } : undefined,
        describedBy: described || "none"
    };
}

/** What the page says about the tooltip right now, read from the page itself. */
export function LiveReadout({ hostRef }: { hostRef: RefObject<HTMLDivElement | null> }): ReactElement {
    const [state, setState] = useState<Readout>();
    useEffect(() => {
        const host = hostRef.current;
        if (!host) {
            return;
        }
        const update = (): void => setState(read(host));
        update();
        const observer = new MutationObserver(update);
        observer.observe(host, { attributes: true, childList: true, subtree: true });
        return () => observer.disconnect();
    }, [hostRef]);
    return (
        <dl className="tooltip-readout" aria-live="polite">
            <dt>Tooltip</dt>
            <dd>{state?.open ? "open" : "closed"}</dd>
            <dt>Content element</dt>
            <dd>
                {state?.content
                    ? `role="tooltip", id ${state.content.id}, hidden ${state.content.hidden}`
                    : "no tooltip element in the page"}
            </dd>
            <dt>aria-describedby on the trigger</dt>
            <dd>{state?.describedBy}</dd>
        </dl>
    );
}

/**
 * The real widget on a stage with room around it. `open` opens it on load. `edge` puts the trigger at the top
 * of the window, so a tooltip placed above it has no room.
 */
export function Demo({
    props,
    hint,
    open = true,
    edge = false,
    readout = false
}: {
    props: TooltipContainerProps;
    hint?: ReactNode;
    open?: boolean;
    edge?: boolean;
    readout?: boolean;
}): ReactElement {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open) {
            return;
        }
        // Floating UI needs a moment to know the trigger before it can open.
        const timer = setTimeout(() => hostRef.current && openLikeAPerson(hostRef.current, props.openOn), 200);
        return () => clearTimeout(timer);
    }, [open, props.openOn]);
    return (
        <div className={edge ? "tooltip-demo tooltip-demo-edge" : "tooltip-demo"}>
            {hint && <Hint>{hint}</Hint>}
            <div className={edge ? "tooltip-stage tooltip-stage-top" : "tooltip-stage"} ref={hostRef}>
                <Tooltip {...props} />
            </div>
            {readout && <LiveReadout hostRef={hostRef} />}
        </div>
    );
}
