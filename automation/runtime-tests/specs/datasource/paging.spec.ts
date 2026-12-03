import { describe, expect, test } from "vitest";
import { names, openDatasourceHarness, type AttrValue } from "./open.ts";
import { countXasRequests } from "../../lib/xas.ts";

describe("datasource harness: paging atoms (core/models/datasource.model, pagination.model)", () => {
    test("the first page: 10 of 25 items, offset 0, limit 10, more items remain", async () => {
        const { harness } = await openDatasourceHarness();
        expect(await harness.snapshot()).toMatchObject({
            itemCount: 10,
            totalCount: 25,
            offset: 0,
            limit: 10,
            hasMoreItems: true,
            isAllItemsPresent: false,
            currentPage: 0
        });
        expect(names(await harness.latest("ds.rows"))).toEqual([
            "Item 01",
            "Item 02",
            "Item 03",
            "Item 04",
            "Item 05",
            "Item 06",
            "Item 07",
            "Item 08",
            "Item 09",
            "Item 10"
        ]);
        // Before the first load: no items (-1), limit Infinity, offset 0.
        expect((await harness.history("itemCount"))[0]).toBe(-1);
        expect((await harness.history("limit"))[0]).toBe("Infinity");
    });

    test("setPage(2) loads the last 5 items at offset 20, with no more items after them", async () => {
        const { harness } = await openDatasourceHarness();
        const rows = harness.next("ds.rows", value => names(value)[0] === "Item 21", 15_000);
        await harness.call("setPage", 2);
        expect(names(await rows)).toEqual(["Item 21", "Item 22", "Item 23", "Item 24", "Item 25"]);
        await harness.waitForSettled(300);
        expect(await harness.snapshot()).toMatchObject({
            itemCount: 5,
            totalCount: 25,
            offset: 20,
            limit: 10,
            hasMoreItems: false,
            isAllItemsPresent: false,
            currentPage: 2
        });
    });

    test("the total count and the loaded row count are written to their attributes", async () => {
        const { harness } = await openDatasourceHarness();
        expect(await harness.latest("attr.totalCountValue")).toMatchObject({ value: 25 });
        expect(await harness.latest("attr.dynamicItemCount")).toMatchObject({ value: 10 });

        const itemCount = harness.next("attr.dynamicItemCount", value => (value as AttrValue).value === 5, 15_000);
        await harness.call("setPage", 2);
        expect(await itemCount).toMatchObject({ value: 5 });
    });

    test("setting the current limit again sends no request; a different limit does", async () => {
        const { page, harness } = await openDatasourceHarness();
        const xas = countXasRequests(page);
        const propsBefore = await harness.props();
        await harness.call("setLimit", 10);
        await harness.waitForSettled(1_000);
        expect(xas.count).toBe(0);
        expect(await harness.props()).toBe(propsBefore);

        // Positive control: the same wait sees a request and new props when the limit asks for more rows than were
        // fetched (a smaller limit is served from the rows already there, without a request, as #2580 observed).
        const limit = harness.next("limit", value => value === 20, 15_000);
        await harness.call("setLimit", 20);
        expect(await limit).toBe(20);
        await harness.waitForSettled(1_000);
        expect(xas.count).toBeGreaterThan(0);
        expect(await harness.props()).toBeGreaterThan(propsBefore);
    });
});

describe("datasource harness: dynamic page attribute (DynamicPagination.feature)", () => {
    // Observed on 11.15: the attribute is first recorded loading and read-only, then available and empty, and it
    // stays empty (null) after the first load. syncCurrentPageToAttribute writes the current page once at setup
    // (fireImmediately) and returns without writing while the attribute is read-only; the page does not change
    // afterwards, so nothing writes it. The skip is inferred from the code and the recorded values, not traced.
    test.fails("the page attribute holds page 1 after the first load", async () => {
        const { harness } = await openDatasourceHarness();
        expect(await harness.latest("attr.dynamicPage")).toMatchObject({ value: 1 });
    });

    test("observed: the page attribute starts loading and read-only, then is available and empty", async () => {
        const { harness } = await openDatasourceHarness();
        expect(await harness.history("attr.dynamicPage")).toEqual([
            { status: "loading", readOnly: true, value: null },
            { status: "available", readOnly: false, value: null }
        ]);
    });

    test("the page attribute follows a page change (1-based)", async () => {
        const { harness } = await openDatasourceHarness();
        const attr = harness.next("attr.dynamicPage", value => (value as AttrValue).value === 2, 15_000);
        await harness.call("setPage", 1);
        expect(await attr).toMatchObject({ value: 2, readOnly: false });
    });
});
