import { describe, expect, test } from "vitest";
import { names, openPageSizeHarness, recordItemRetrieveAmounts, type AttrValue } from "./open.ts";

describe("datasource harness: dynamic page size attribute (DynamicPagination.feature)", () => {
    // Bug: with dynamicPageSize bound, the grid starts at page size 0 (paginationConfig's initPageSize) and only
    // leaves it when the attribute holds a size above 0. With the attribute empty it stays at limit 0: no rows, no
    // total count, and the attribute stays empty.
    test.fails(
        "bug: an empty page size attribute: the grid loads its configured 10 items and writes 10 into the attribute",
        async () => {
            const retrieves = await recordItemRetrieveAmounts();
            const { harness } = await openPageSizeHarness("/p/datasource-harness-page-size");
            retrieves.stop();
            // Limit 0 is answered in the client without a request, so the first request shows the first real load.
            expect(retrieves.amounts).toEqual([10]);
            expect(await harness.snapshot()).toMatchObject({
                pageSize: 10,
                limit: 10,
                offset: 0,
                itemCount: 10,
                totalCount: 25
            });
            expect(names(await harness.latest("ds.rows"))).toHaveLength(10);
            expect(await harness.latest("attr.dynamicPageSize")).toMatchObject({ status: "available", value: 10 });
        }
    );

    test("a microflow that sets the page size attribute to 5 sets the grid's page size, and the grid writes nothing back", async () => {
        const { page, harness } = await openPageSizeHarness("/p/datasource-harness-page-size");
        const before = (await harness.history("attr.dynamicPageSize")).length;
        const itemCount = harness.next("itemCount", count => count === 5, 15_000);
        await page.locator(".mx-name-btnSetPageSize5").click();
        expect(await itemCount).toBe(5);
        await harness.waitForSettled(1_000);
        expect(await harness.snapshot()).toMatchObject({ pageSize: 5, limit: 5, offset: 0, itemCount: 5 });
        expect(names(await harness.latest("ds.rows"))).toEqual(["Item 01", "Item 02", "Item 03", "Item 04", "Item 05"]);
        expect((await harness.history("attr.dynamicPageSize")).slice(before)).toEqual([
            { status: "available", readOnly: false, value: 5 }
        ]);
    });

    // The control for "keeps 5" is the empty-attribute spec above: there the grid's write of 10 is recorded.
    test("a page size attribute that holds 5 when the page opens: the grid loads 5 items and the attribute keeps 5", async () => {
        const retrieves = await recordItemRetrieveAmounts();
        const { harness } = await openPageSizeHarness("/p/datasource-harness-page-size-5");
        retrieves.stop();
        expect(retrieves.amounts).toEqual([5]);
        expect(await harness.snapshot()).toMatchObject({
            pageSize: 5,
            limit: 5,
            offset: 0,
            itemCount: 5,
            totalCount: 25
        });
        expect(names(await harness.latest("ds.rows"))).toEqual(["Item 01", "Item 02", "Item 03", "Item 04", "Item 05"]);
        const history = (await harness.history("attr.dynamicPageSize")) as AttrValue[];
        expect(history.at(-1)).toMatchObject({ status: "available", value: 5 });
        expect(history.filter(entry => entry.value !== null && entry.value !== 5)).toEqual([]);
    });
});
