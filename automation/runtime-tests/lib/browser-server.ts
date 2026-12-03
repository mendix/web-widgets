import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type BrowserServer } from "playwright";
import type { TestProject } from "vitest/node";

declare module "vitest" {
    export interface ProvidedContext {
        wsEndpoint: string;
        baseURL: string;
        /** Where the worker saves the shared context's cookies, so the teardown can end its Mendix session. */
        storageStatePath: string;
    }
}

export interface RunBrowser {
    server: BrowserServer;
    storageStatePath: string;
    close(): Promise<void>;
}

/** Starts the run's one browser and hands its address and the app's address to the test workers. */
export async function provideBrowser(project: TestProject, baseURL: string): Promise<RunBrowser> {
    const server = await chromium.launchServer({ headless: true });
    const dir = mkdtempSync(join(tmpdir(), "runtime-tests-"));
    const storageStatePath = join(dir, "storage-state.json");
    project.provide("wsEndpoint", server.wsEndpoint());
    project.provide("baseURL", baseURL);
    project.provide("storageStatePath", storageStatePath);
    return {
        server,
        storageStatePath,
        async close() {
            await server.close();
            rmSync(dir, { recursive: true, force: true });
        }
    };
}

/**
 * Logs the run's session out. The trial runtime allows about 6 sessions and keeps a session after its browser is
 * gone, so without this every run would leave one behind.
 */
export async function endMendixSession(
    server: BrowserServer,
    baseURL: string,
    storageStatePath: string
): Promise<void> {
    if (!existsSync(storageStatePath)) {
        return;
    }
    const browser = await chromium.connect(server.wsEndpoint());
    try {
        const context = await browser.newContext({ baseURL, storageState: storageStatePath });
        const page = await context.newPage();
        await page.goto("/");
        await page.waitForFunction(
            () => typeof (window as { mx?: { logout?: unknown } }).mx?.logout === "function",
            undefined,
            {
                timeout: 30_000
            }
        );
        await page.evaluate(() => (window as unknown as { mx: { logout(): void } }).mx.logout());
        await page.waitForLoadState("load");
    } finally {
        await browser.close();
    }
}
