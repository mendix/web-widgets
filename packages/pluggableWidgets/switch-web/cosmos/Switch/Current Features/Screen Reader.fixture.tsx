import { ReactElement, useEffect, useState } from "react";
import { Demo } from "../../Demo";

interface Announcement {
    role: string | null;
    name: string;
    checked: string | null;
    disabled: string | null;
}

/** What assistive technology gets from the page, read from the live attributes of the widget. */
function Announced({ id }: { id: string }): ReactElement {
    const [announced, setAnnounced] = useState<Announcement>();
    useEffect(() => {
        const read = (): void => {
            const toggle = document.querySelector<HTMLElement>(`[role=switch][aria-labelledby="${id}-label"]`);
            if (toggle) {
                const name = document.getElementById(`${id}-label`)?.textContent ?? "";
                setAnnounced({
                    role: toggle.getAttribute("role"),
                    name,
                    checked: toggle.getAttribute("aria-checked"),
                    disabled: toggle.getAttribute("aria-disabled")
                });
            }
        };
        read();
        const observer = new MutationObserver(read);
        observer.observe(document.body, {
            attributes: true,
            subtree: true,
            attributeFilter: ["aria-checked", "aria-disabled"]
        });
        return () => observer.disconnect();
    }, [id]);
    return (
        <div className="switch-box">
            <h4>Read by a screen reader</h4>
            <p>
                {announced
                    ? `${announced.role}, "${announced.name || "no name"}", ${announced.checked === "true" ? "on" : "off"}${announced.disabled === "true" ? ", dimmed" : ""}`
                    : ""}
            </p>
        </div>
    );
}

export default {
    "With a label": () => <Demo label="Notifications">{id => <Announced id={id} />}</Demo>,
    "Read-only": () => (
        <Demo label="Notifications" value readOnly>
            {id => <Announced id={id} />}
        </Demo>
    ),
    "Without a label": () => <Demo label={null}>{id => <Announced id={id} />}</Demo>
};
