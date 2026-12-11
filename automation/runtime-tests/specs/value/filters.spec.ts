import { describe, expect, test } from "vitest";
import { allItems, nextItems, openValueHarness, type ListState } from "./open.ts";

const numbers = (ns: number[]): string[] => ns.map(n => `Item ${String(n).padStart(2, "0")}`);

describe("value harness: filter stores reach the data source (CombinedFilter, QueryParamsService)", () => {
    test("all 25 items load without a filter", async () => {
        const { harness } = await openValueHarness();
        expect(await harness.latest("datasource.items")).toEqual(allItems);
        expect(await harness.latest("datasource")).toMatchObject({ status: "available", filter: null });
    });

    test("a text filter: the condition read back equals the one sent, and the runtime applies it", async () => {
        const { harness } = await openValueHarness();
        // Lower case on purpose: the test relies on contains being case-insensitive on the runtime.
        const items = nextItems(harness, list => list.length === 10);
        await harness.call("setTextFilter", "contains", "item 1");
        expect(await items).toEqual(numbers([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]));
        const sent = await harness.latest("filter.combined");
        expect(sent).toBe('contains(name, "item 1")');
        expect(((await harness.latest("datasource")) as ListState).filter).toBe(sent);
    });

    test("a number filter compares Big literals numerically on a Decimal attribute", async () => {
        const { harness } = await openValueHarness();
        // Item N has Amount N * 10.5: above 200 are Item 20 (210) to Item 25.
        const items = nextItems(harness, list => list.length === 6);
        await harness.call("setNumberFilter", "greater", "200");
        expect(await items).toEqual(numbers([20, 21, 22, 23, 24, 25]));
    });

    test("an enumeration filter selects by enumeration key", async () => {
        const { harness } = await openValueHarness();
        // Status by N mod 3: 2 is Closed.
        const items = nextItems(harness, list => list.length === 8);
        await harness.call("selectEnumOptions", ["Closed"]);
        expect(await items).toEqual(numbers([2, 5, 8, 11, 14, 17, 20, 23]));
    });

    test("a reference filter selects the items of one category", async () => {
        const { harness } = await openValueHarness();
        await harness.waitFor("filter.ref", ref => (ref as { options: string[] }).options.length === 3, 15_000);
        // Category by N mod 3: 0 is Category A.
        const items = nextItems(harness, list => list.length === 8);
        await harness.call("selectRefOptions", ["Category A"]);
        expect(await items).toEqual(numbers([3, 6, 9, 12, 15, 18, 21, 24]));
    });

    test("clearing the filters brings all items back", async () => {
        const { harness } = await openValueHarness();
        const filtered = nextItems(harness, list => list.length === 6);
        await harness.call("setNumberFilter", "greater", "200");
        await filtered;
        const all = nextItems(harness, list => list.length === 25);
        await harness.call("clearFilters");
        expect(await all).toEqual(allItems);
        await harness.waitForSettled(500);
        expect(((await harness.latest("datasource")) as ListState).filter).toBeNull();
    });
});

describe("value harness: sort store (SortStoreHost, SortOrderStore)", () => {
    test("sorting by amount descending reverses the items; clearing the sort restores the data source's order", async () => {
        const { harness } = await openValueHarness();
        const sorted = nextItems(harness, list => list[0] === "Item 25");
        await harness.call("setSort", ["amount", "desc"]);
        expect(await sorted).toEqual([...allItems].reverse());

        const restored = nextItems(harness, list => list[0] === "Item 01");
        await harness.call("setSort");
        expect(await restored).toEqual(allItems);
    });
});
