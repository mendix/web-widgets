import { describe, expect, test } from "vitest";
import { seedDifferences, seededItems } from "../lib/seed-check.ts";

describe("seedDifferences", () => {
    test("the seeded items, in any order, have no differences", () => {
        expect(seedDifferences([...seededItems()].reverse())).toEqual([]);
    });

    test("names a missing item, a changed amount and extra items", () => {
        const items = seededItems().filter(item => item.name !== "Item 25");
        items[0] = { name: "Item 01", amount: "11.5" };
        items.push({ name: "Added item", amount: "1" }, { name: "Added item", amount: "1" });

        expect(seedDifferences(items)).toEqual([
            "Item 01 has Amount 11.5, seeded 10.5",
            "missing Item 25",
            "2 extra: Added item, Added item"
        ]);
    });
});
