import type { Locator } from "vitest/browser";

export interface DragOptions {
    /** Where to press, in CSS pixels from the element's top-left corner. Defaults to its middle. */
    from?: { x: number; y: number };
}

/** Drags the element by (dx, dy) CSS pixels with Playwright's real mouse: down, move in steps, up. */
export function dragBy(locator: Locator, dx: number, dy: number, options?: DragOptions): Promise<void>;

declare module "vitest/browser" {
    interface BrowserCommands {
        dragBy(selector: string, dx: number, dy: number, from?: { x: number; y: number }): Promise<void>;
    }
}
