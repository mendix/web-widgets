import { RefCallback, useCallback, useEffect, useState } from "react";

function contentInlineSize(entry: ResizeObserverEntry): number {
    const box = entry.contentBoxSize?.[0];
    return Math.floor(box ? box.inlineSize : entry.contentRect.width);
}

/**
 * Tracks the content-box inline size of an element, floored to whole pixels.
 * Returns `undefined` while the width is unknown (not measured yet, or 0 when hidden).
 * Changes of 1px or less are ignored to avoid resize loops caused by rounding.
 */
export function useElementWidth<T extends Element>(enabled: boolean): [RefCallback<T>, number | undefined] {
    const [element, setElement] = useState<T | null>(null);
    const [width, setWidth] = useState<number | undefined>(undefined);

    useEffect(() => {
        if (!enabled || !element || typeof ResizeObserver === "undefined") {
            return;
        }
        const observer = new ResizeObserver(entries => {
            const entry = entries[entries.length - 1];
            if (!entry) {
                return;
            }
            const next = contentInlineSize(entry);
            if (next <= 0) {
                return;
            }
            setWidth(prev => (prev !== undefined && Math.abs(prev - next) <= 1 ? prev : next));
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [enabled, element]);

    const ref = useCallback<RefCallback<T>>(node => setElement(node), []);

    return [ref, enabled ? width : undefined];
}
