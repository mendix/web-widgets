import { existsSync } from "node:fs";
import { chromium, type BrowserContext, type Page } from "playwright";
import { inject } from "vitest";

let context: Promise<BrowserContext> | undefined;
const openPages = new Set<Page>();

/**
 * The run's one browser context. Every page shares its cookies, so the whole run uses one Mendix session:
 * the trial runtime allows only about 5.
 */
export function sharedContext(): Promise<BrowserContext> {
    context ??= chromium.connect(inject("wsEndpoint")).then(browser => {
        const storageState = inject("storageStatePath");
        return browser.newContext({
            baseURL: inject("baseURL"),
            locale: "en-US",
            timezoneId: "UTC",
            // The global setup's seed check started the run's session; reuse it.
            storageState: existsSync(storageState) ? storageState : undefined
        });
    });
    return context;
}

/** Opens `path` (relative to the app URL) in a new page of the shared context. The page closes after the test. */
export async function openPage(path: string, { timeoutMs = 60_000 }: { timeoutMs?: number } = {}): Promise<Page> {
    const context = await sharedContext();
    const page = await context.newPage();
    openPages.add(page);
    await page.goto(path, { timeout: timeoutMs });
    await context.storageState({ path: inject("storageStatePath") });
    return page;
}

export async function closeOpenPages(): Promise<void> {
    const pages = [...openPages];
    openPages.clear();
    await Promise.all(pages.map(page => page.close()));
}
