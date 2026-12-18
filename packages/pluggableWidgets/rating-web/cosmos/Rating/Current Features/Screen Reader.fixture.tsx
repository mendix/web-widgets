import { ReactElement, useEffect, useRef, useState } from "react";
import { Demo } from "../../Demo";

interface Announcement {
    role: string | null;
    radios: number;
    checked: string | null;
    disabled: string | null;
}

/** What assistive technology gets from the page, read from the live attributes of the widget. */
function Announced(): ReactElement {
    const ref = useRef<HTMLDivElement>(null);
    const [announced, setAnnounced] = useState<Announcement>();
    useEffect(() => {
        const read = (): void => {
            const group = ref.current?.parentElement?.querySelector("[role=radiogroup]");
            if (group) {
                setAnnounced({
                    role: group.getAttribute("role"),
                    radios: group.querySelectorAll("[role=radio]").length,
                    checked: group.querySelector("[role=radio][aria-checked=true]")?.getAttribute("aria-label") ?? null,
                    disabled: group.getAttribute("aria-disabled")
                });
            }
        };
        read();
        const observer = new MutationObserver(read);
        observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["aria-checked"] });
        return () => observer.disconnect();
    }, []);
    return (
        <div className="rating-box" ref={ref}>
            <h4>Read by a screen reader</h4>
            <p>
                {announced
                    ? `${announced.role}, ${announced.radios} radio buttons, ${announced.checked ? `"${announced.checked}" selected` : "none selected"}${announced.disabled ? ", disabled" : ", not marked as disabled"}. No label is connected to the group.`
                    : ""}
            </p>
        </div>
    );
}

export default {
    "A score of 3": () => (
        <Demo value={3}>
            <Announced />
        </Demo>
    ),
    "No score": () => (
        <Demo>
            <Announced />
        </Demo>
    ),
    "Read-only": () => (
        <Demo value={3} readOnly>
            <Announced />
        </Demo>
    )
};
