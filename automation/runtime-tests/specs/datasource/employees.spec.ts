import { describe, expect, test } from "vitest";
import { openEmployeeHarness, type Row } from "./open.ts";

// Expected values come from the EmployeeDB module's small snapshot (JSON_SNAPSHOT_SMALL at the tag pinned in
// test-app/employee-db.sh): its 50 employees ordered by `_id`, as `first_name` and `children`.
const FIRST_PAGE = [
    ["Annie", 0],
    ["Herman", 5],
    ["Alejandro", 0],
    ["Effie", 2],
    ["Jorge", 0],
    ["Hulda", 2],
    ["Brian", 3],
    ["Rosie", 3],
    ["Danny", 4],
    ["Mario", 4]
];
const LAST_PAGE = [
    ["Ivan", 0],
    ["Lelia", 2],
    ["Mamie", 4],
    ["Logan", 3],
    ["Blanche", 2],
    ["Floyd", 3],
    ["Herman", 2],
    ["Johanna", 0],
    ["Marc", 5],
    ["Ellen", 3]
];

function nameAndChildren(rows: unknown): Array<[string, number]> {
    return (rows as Row[]).map(row => [row.name, row.amount]);
}

describe("datasource harness over the EmployeeDB module's employees", () => {
    test("the first page holds the snapshot's first 10 of 50 employees", async () => {
        const { harness } = await openEmployeeHarness();
        expect(await harness.snapshot()).toMatchObject({
            itemCount: 10,
            totalCount: 50,
            offset: 0,
            limit: 10,
            hasMoreItems: true,
            currentPage: 0
        });
        expect(nameAndChildren(await harness.latest("ds.rows"))).toEqual(FIRST_PAGE);
    });

    test("setPage(4) loads the snapshot's last 10 employees, with no more items after them", async () => {
        const { harness } = await openEmployeeHarness();
        const rows = harness.next("ds.rows", value => nameAndChildren(value)[0]?.[0] === "Ivan", 15_000);
        await harness.call("setPage", 4);
        expect(nameAndChildren(await rows)).toEqual(LAST_PAGE);
        await harness.waitForSettled(300);
        expect(await harness.snapshot()).toMatchObject({
            itemCount: 10,
            totalCount: 50,
            offset: 40,
            hasMoreItems: false,
            currentPage: 4
        });
    });
});
