import { commands } from "vitest/browser";

export function stubRequests(pattern, response = {}) {
    return commands.stubRequests(pattern.source, pattern.flags, response);
}
