import { commands } from "vitest/browser";

export function dragBy(locator, dx, dy, options = {}) {
    return commands.dragBy(locator.selector, dx, dy, options.from);
}
