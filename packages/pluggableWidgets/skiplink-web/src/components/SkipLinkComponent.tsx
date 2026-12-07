import classNames from "classnames";
import { CSSProperties, MouseEvent, ReactElement, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "../ui/SkipLink.scss";

export interface SkipLinkTarget {
    text: string;
    targetId: string;
}

export interface SkipLinkComponentProps {
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    links: SkipLinkTarget[];
}

function findTarget(targetId: string): HTMLElement | undefined {
    if (targetId === "") {
        const main = document.getElementsByTagName("main")[0];
        if (!main) {
            console.error(
                "Could not find a main element on page and no target element ID specified in widget properties."
            );
        }
        return main;
    }
    const target = document.getElementById(targetId);
    if (!target) {
        console.error(`Target element ID '${targetId}' was not found on the page`);
    }
    return target ?? undefined;
}

function moveFocusTo(target: HTMLElement): void {
    if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
    }
    target.focus();
}

/**
 * Renders the skip links as the first child of #root, so they are the first stop in the tab order.
 */
export function SkipLinkComponent(props: SkipLinkComponentProps): ReactElement {
    const [linkRoot] = useState(() => document.createElement("div"));

    useEffect(() => {
        const root = document.getElementById("root");
        if (root) {
            root.prepend(linkRoot);
        } else {
            console.error("No root element found on page");
        }
        return () => linkRoot.remove();
    }, [linkRoot]);

    function handleClick(event: MouseEvent, targetId: string): void {
        event.preventDefault();
        const target = findTarget(targetId);
        if (target) {
            moveFocusTo(target);
        }
    }

    return createPortal(
        <div className={classNames("widget-skip-link-container", props.class)} style={props.style}>
            {props.links.map(link => (
                <a
                    key={`${link.targetId}:${link.text}`}
                    className="widget-skip-link"
                    href={`#${link.targetId}`}
                    tabIndex={props.tabIndex}
                    onClick={e => handleClick(e, link.targetId)}
                >
                    {link.text}
                </a>
            ))}
        </div>,
        linkRoot
    );
}
