import { describe, expect, test } from "vitest";
import { openDatasourceHarness } from "./open.ts";

describe("datasource harness: selection (selection.model, createSelectionHelper, SelectAllService)", () => {
    test("selecting a row reaches the selection props and runs onSelectionChange once", async () => {
        const { page, harness } = await openDatasourceHarness();
        const [first] = (await harness.latest("ds.items")) as string[];
        const ids = harness.next("selection.ids", value => (value as string[]).length === 1, 15_000);
        await harness.call("select", first, false, true);
        expect(await ids).toEqual([first]);
        await harness.waitForSettled(500);
        expect(await harness.snapshot()).toMatchObject({ selectedCount: 1, selectionStatus: "some" });
        await expect
            .poll(() => page.locator(".mx-name-stateText").textContent(), { timeout: 10_000 })
            .toContain("selection changes 1");
    });

    // Flagged likely to fail by the harness author: SelectAllService selects the objects of every page with
    // setSelection, and #2580 saw the runtime refuse objects that are not in the list.
    test("select all selects all 25 rows, also those outside the current page", async () => {
        const { harness } = await openDatasourceHarness();
        const ids = harness.next("selection.ids", value => (value as string[]).length === 25, 30_000);
        await harness.call("selectAll");
        expect(await ids).toHaveLength(25);
        await harness.waitForSettled(500);
        expect(await harness.snapshot()).toMatchObject({ selectedCount: 25, isAllItemsSelected: true });
        expect(await harness.latest("limit")).toBe(10);
    });
});
