import type { TestProject } from "vitest/node";
import { provideBrowser } from "../lib/browser-server.ts";

export default async function setup(project: TestProject): Promise<() => Promise<void>> {
    const url = process.env.RUNTIME_TESTS_URL;
    if (!url) {
        throw new Error(
            "RUNTIME_TESTS_URL is not set. Start the app with runtime/runtime.sh start and set " +
                "RUNTIME_TESTS_URL to the address it prints (for example http://localhost:8171)."
        );
    }
    const server = await provideBrowser(project, url);
    return () => server.close();
}
