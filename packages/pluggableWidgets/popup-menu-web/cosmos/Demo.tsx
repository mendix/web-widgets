import { ReactElement, ReactNode, RefObject, useEffect, useRef, useState } from "react";
import { LogEntry, PopupMenuOptions, usePopupMenu } from "./usePopupMenu";
import PopupMenu from "../src/PopupMenu";
import type { TriggerEnum } from "../typings/PopupMenuProps";

const CLICKABLE = "button, a[href], input, [role=button]";

/** Opens the menu the way a person would: a click on the trigger, or the pointer moving over it. */
function openLikeAPerson(host: HTMLElement, trigger: TriggerEnum): void {
    const reference = host.querySelector<HTMLElement>(".popupmenu-trigger");
    // The Show preview setting opens the menu by itself, and a click would close it again.
    if (!reference || host.querySelector(".popupmenu-menu")) {
        return;
    }
    if (trigger === "onhover") {
        reference.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    } else {
        (reference.querySelector<HTMLElement>(CLICKABLE) ?? reference).click();
    }
}

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

export function ActionLog({ log, hint }: { log: LogEntry[]; hint?: string }): ReactElement {
    return (
        <div className="popupmenu-box">
            <h4>Actions the widget ran</h4>
            {log.length ? (
                <ol>
                    {log.map(entry => (
                        <li key={entry.id}>{entry.text}</li>
                    ))}
                </ol>
            ) : (
                <p>{hint ?? "Nothing yet. Choose an item."}</p>
            )}
        </div>
    );
}

interface Readout {
    open: boolean;
    items: number;
    expanded: string;
    haspopup: string;
    controls: string;
    role: string;
}

function read(host: HTMLElement): Readout {
    const menu = host.querySelector<HTMLElement>(".popupmenu-menu");
    // The widget puts the menu button state on the first button-like element in the trigger, else on the trigger.
    const wrapper = host.querySelector<HTMLElement>(".popupmenu-trigger");
    const button = wrapper?.querySelector<HTMLElement>('button, a[href], [role="button"]') ?? wrapper;
    return {
        open: !!menu,
        items: menu?.querySelectorAll("[role=menuitem]").length ?? 0,
        expanded: button?.getAttribute("aria-expanded") ?? "not set",
        haspopup: button?.getAttribute("aria-haspopup") ?? "not set",
        controls: button?.getAttribute("aria-controls") ?? "not set",
        role: menu?.getAttribute("role") ?? "no menu in the page"
    };
}

/** What the page says about the menu right now, read from the page itself. */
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
        <dl className="popupmenu-readout" aria-live="polite">
            <dt>Menu</dt>
            <dd>{state?.open ? `open, ${state.items} items` : "closed"}</dd>
            <dt>aria-haspopup on the trigger</dt>
            <dd>{state?.haspopup}</dd>
            <dt>aria-expanded on the trigger</dt>
            <dd>{state?.expanded}</dd>
            <dt>aria-controls on the trigger</dt>
            <dd>{state?.controls}</dd>
            <dt>role of the menu</dt>
            <dd>{state?.role}</dd>
        </dl>
    );
}

/**
 * The real widget on a stage with room around it. `open` opens it on load, as a person would. `wrap` puts the
 * widget inside other elements, for the pages about clipping.
 */
export function Demo({
    options,
    hint,
    open = true,
    showLog = true,
    readout = false,
    wrap,
    children
}: {
    options?: PopupMenuOptions;
    hint?: ReactNode;
    open?: boolean;
    showLog?: boolean;
    readout?: boolean;
    wrap?: (widget: ReactElement) => ReactElement;
    children?: ReactNode;
}): ReactElement {
    const { props, log } = usePopupMenu(options);
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (!open) {
            return;
        }
        // Floating UI needs a moment to know the trigger before it can open.
        const timer = setTimeout(() => hostRef.current && openLikeAPerson(hostRef.current, props.trigger), 250);
        return () => clearTimeout(timer);
    }, [open, props.trigger]);
    const widget = <PopupMenu {...props} />;
    return (
        <div className="popupmenu-demo">
            {hint && <Hint>{hint}</Hint>}
            <div className="popupmenu-stage" ref={hostRef}>
                {wrap ? wrap(widget) : widget}
            </div>
            {showLog && <ActionLog log={log} />}
            {readout && <LiveReadout hostRef={hostRef} />}
            {children}
        </div>
    );
}
