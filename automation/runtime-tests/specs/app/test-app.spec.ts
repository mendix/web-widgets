import type { Page } from "playwright";
import { describe, expect, test } from "vitest";
import { openHarness } from "../../lib/harness.ts";
import { openPage } from "../../lib/session.ts";

interface ItemRow {
    name: string;
    amount: string;
    status: string;
    category: string;
}

// mx.data is the Mendix client's data API; with guest access it reads what the anonymous role may read.
function readItems(page: Page): Promise<ItemRow[]> {
    return page.evaluate(
        () =>
            new Promise<ItemRow[]>((resolve, reject) => {
                const mx = (window as any).mx;
                mx.data.get({
                    xpath: "//RuntimeTests.Category",
                    error: reject,
                    callback: (categories: any[]) => {
                        const names = new Map(categories.map(c => [c.getGuid(), c.get("Name")]));
                        mx.data.get({
                            xpath: "//RuntimeTests.Item",
                            error: reject,
                            callback: (items: any[]) =>
                                resolve(
                                    items
                                        .map(o => ({
                                            name: o.get("Name"),
                                            amount: String(o.get("Amount")),
                                            status: o.get("Status"),
                                            category: names.get(o.get("RuntimeTests.Item_Category")) ?? ""
                                        }))
                                        .sort((a, b) => a.name.localeCompare(b.name))
                                )
                        });
                    }
                });
            })
    );
}

async function openHarnessPage(path: string): Promise<Page> {
    const page = await openPage(path);
    await page.waitForFunction(() => (window as any).mx?.data !== undefined, undefined, { timeout: 60_000 });
    await page.locator(".mx-name-btnAddItem").waitFor({ timeout: 60_000 });
    return page;
}

async function clickAndWaitForItems(
    page: Page,
    button: string,
    done: (items: ItemRow[]) => boolean
): Promise<ItemRow[]> {
    await page.locator(`.mx-name-${button}`).click();
    const deadline = Date.now() + 15_000;
    for (;;) {
        const items = await readItems(page);
        if (done(items)) {
            return items;
        }
        if (Date.now() > deadline) {
            throw new Error(`Items did not change as expected after ${button}: ${JSON.stringify(items)}`);
        }
        await new Promise(resolve => setTimeout(resolve, 200));
    }
}

describe("test app", () => {
    test.each([
        ["/p/datasource-harness", "datasource"],
        ["/p/datasource-harness-page3", "datasource"],
        ["/p/datasource-harness-page-size", "datasource"],
        ["/p/datasource-harness-page-size-5", "datasource"],
        ["/p/value-harness", "value"]
    ])("serves %s with its harness", async (path, harness) => {
        const page = await openHarnessPage(path);
        await expect(openHarness(page, harness)).resolves.toMatchObject({ name: harness });
    });

    test("seeds 25 items over 3 categories", async () => {
        const page = await openHarnessPage("/p/datasource-harness");
        const items = await readItems(page);
        expect(items).toHaveLength(25);
        expect(items[0]).toEqual({ name: "Item 01", amount: "10.5", status: "Active", category: "Category B" });
        expect(items[24]).toEqual({ name: "Item 25", amount: "262.5", status: "Active", category: "Category B" });
        const perCategory = Object.groupBy(items, item => item.category);
        expect(Object.keys(perCategory).sort()).toEqual(["Category A", "Category B", "Category C"]);
        expect(perCategory["Category A"]).toHaveLength(8);
    });

    test("buttons add an item, change an amount, delete an item and reset the data", async () => {
        const page = await openHarnessPage("/p/datasource-harness");
        let items = await clickAndWaitForItems(page, "btnAddItem", rows => rows.length === 26);
        expect(items.find(item => item.name === "Added item")).toEqual({
            name: "Added item",
            amount: "1",
            status: "Open",
            category: "Category A"
        });

        items = await clickAndWaitForItems(page, "btnIncreaseAmount", rows => rows[1]?.amount !== "10.5");
        expect(items.find(item => item.name === "Item 01")?.amount).toBe("11.5");

        items = await clickAndWaitForItems(page, "btnDeleteLast", rows => rows.length === 25);
        expect(items.map(item => item.name)).not.toContain("Item 25");

        items = await clickAndWaitForItems(page, "btnReset", rows => rows.length === 25 && rows[0].amount === "10.5");
        expect(items.map(item => item.name)).toContain("Item 25");
        expect(items.map(item => item.name)).not.toContain("Added item");
    });
});
