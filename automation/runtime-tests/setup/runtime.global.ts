import type { TestProject } from "vitest/node";
import { endMendixSession, provideBrowser } from "../lib/browser-server.ts";

export default async function setup(project: TestProject): Promise<() => Promise<void>> {
    const url = process.env.RUNTIME_TESTS_URL;
    if (!url) {
        throw new Error(
            "RUNTIME_TESTS_URL is not set. Start the app with runtime/runtime.sh start and set " +
                "RUNTIME_TESTS_URL to the address it prints (for example http://localhost:8171)."
        );
    }
    const browser = await provideBrowser(project, url);
    return async () => {
        try {
            await endMendixSession(browser.server, url, browser.storageStatePath);
        } finally {
            await browser.close();
        }
    };
}
