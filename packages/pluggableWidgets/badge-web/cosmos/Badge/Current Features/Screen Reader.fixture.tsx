import { ReactElement, useEffect, useState } from "react";
import { Demo } from "../../Demo";

/** What assistive technology gets from the page, read from the live attributes of the widget. */
function Announced(): ReactElement {
    const [text, setText] = useState("");
    useEffect(() => {
        const read = (): void => {
            const badge = document.querySelector<HTMLElement>(".widget-badge");
            if (badge) {
                const role = badge.getAttribute("role");
                const tabIndex = badge.getAttribute("tabindex");
                setText(
                    `${role ?? "plain text"}, "${badge.textContent || "no text"}"${tabIndex !== null ? `, tab stop ${tabIndex}` : ""}`
                );
            }
        };
        read();
        const observer = new MutationObserver(read);
        observer.observe(document.body, {
            attributes: true,
            childList: true,
            subtree: true,
            attributeFilter: ["role", "tabindex"]
        });
        return () => observer.disconnect();
    }, []);
    return (
        <div className="badge-box">
            <h4>Read by a screen reader</h4>
            <p>{text}</p>
        </div>
    );
}

export default {
    "With an action": () => (
        <Demo action="run" value="3 new" className="label-primary">
            <Announced />
        </Demo>
    ),
    "Without an action": () => (
        <Demo value="3 new" className="label-primary">
            <Announced />
        </Demo>
    ),
    "Empty text": () => (
        <Demo value="" className="label-danger">
            <Announced />
        </Demo>
    )
};
