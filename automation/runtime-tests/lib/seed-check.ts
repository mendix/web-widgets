import { chromium, type BrowserServer } from "playwright";

interface SeededItem {
    name: string;
    amount: string;
}

/** The items test-app/model.mdl seeds: "Item 01" … "Item 25", Amount n × 10.5. */
export function seededItems(): SeededItem[] {
    return Array.from({ length: 25 }, (_, i) => ({
        name: `Item ${String(i + 1).padStart(2, "0")}`,
        amount: String((i + 1) * 10.5)
    }));
}

/** What differs between the app's items and the seeded ones; empty when they match. */
export function seedDifferences(actual: SeededItem[], expected = seededItems()): string[] {
    const byName = new Map(actual.map(item => [item.name, item]));
    const differences: string[] = [];
    for (const item of expected) {
        const found = byName.get(item.name);
        if (!found) {
            differences.push(`missing ${item.name}`);
        } else if (found.amount !== item.amount) {
            differences.push(`${item.name} has Amount ${found.amount}, seeded ${item.amount}`);
        }
    }
    const expectedNames = new Set(expected.map(item => item.name));
    const extra = actual.filter(item => !expectedNames.has(item.name));
    if (extra.length > 0) {
        differences.push(`${extra.length} extra: ${extra.map(item => item.name).join(", ")}`);
    }
    return differences;
}

/**
 * Fails at once when the app's database no longer holds the seeded items (someone pressed the data buttons),
 * so a changed database is not reported as failing specs. It uses the run's session: the cookies go to
 * `storageStatePath`, which the shared context loads.
 */
export async function assertSeededData(
    server: BrowserServer,
    baseURL: string,
    storageStatePath: string
): Promise<void> {
    const browser = await chromium.connect(server.wsEndpoint());
    let items: SeededItem[];
    try {
        const context = await browser.newContext({ baseURL, locale: "en-US", timezoneId: "UTC" });
        const page = await context.newPage();
        await page.goto("/", { timeout: 60_000 });
        await page.waitForFunction(() => (window as any).mx?.data !== undefined, undefined, { timeout: 60_000 });
        items = await page.evaluate(
            () =>
                new Promise<SeededItem[]>((resolve, reject) => {
                    (window as any).mx.data.get({
                        xpath: "//RuntimeTests.Item",
                        error: reject,
                        callback: (objects: any[]) =>
                            resolve(objects.map(o => ({ name: o.get("Name"), amount: String(o.get("Amount")) })))
                    });
                })
        );
        await context.storageState({ path: storageStatePath });
    } finally {
        await browser.close();
    }
    const differences = seedDifferences(items);
    if (differences.length > 0) {
        throw new Error(
            `The app at ${baseURL} does not hold the 25 seeded items (${items.length} items: ${differences.join("; ")}). ` +
                "Its data was changed, for example with the page's data buttons. Press Reset data on a harness page, " +
                "or start a fresh app with runtime/runtime.sh, then run again."
        );
    }
}
