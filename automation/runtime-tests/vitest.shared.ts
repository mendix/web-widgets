import type { ViteUserConfig } from "vitest/config";

/**
 * All spec files run one after another in one worker that keeps its modules (isolate: false), so they share
 * lib/session.ts and with it one browser context and one Mendix session.
 */
export const sharedTestConfig = {
    environment: "node",
    maxWorkers: 1,
    isolate: false,
    fileParallelism: false,
    setupFiles: ["./setup/close-pages.ts"],
    testTimeout: 60_000,
    hookTimeout: 60_000
} satisfies ViteUserConfig["test"];
