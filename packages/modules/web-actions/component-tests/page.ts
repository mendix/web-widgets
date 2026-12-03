import { onTestFinished } from "vitest";

/** Puts the markup on the page for the rest of the test. */
export function mount(html: string): HTMLElement {
    const root = document.createElement("div");
    root.innerHTML = html;
    document.body.append(root);
    onTestFinished(() => {
        root.remove();
        window.scrollTo({ top: 0, behavior: "instant" });
    });
    return root;
}

/** The name of the focused element, or null when nothing has focus. */
export function focusedName(): string | null {
    const element = document.activeElement;
    if (!element || element === document.body) {
        return null;
    }
    return element.getAttribute("aria-label") ?? element.textContent;
}

/** Resolves when the browser has finished scrolling the window, smooth animation included. */
export function scrollEnd(): Promise<void> {
    return new Promise(resolve => window.addEventListener("scrollend", () => resolve(), { once: true }));
}
