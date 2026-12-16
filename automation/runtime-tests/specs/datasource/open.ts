import type { Page, Request } from "playwright";
import { openHarness, type Harness } from "../../lib/harness.ts";
import { openPage, sharedContext } from "../../lib/session.ts";

export type DsAtom =
    | "ds.status"
    | "ds.items"
    | "ds.rows"
    | "itemCount"
    | "totalCount"
    | "offset"
    | "limit"
    | "hasMoreItems"
    | "isAllItemsPresent"
    | "selection.ids"
    | "selectedCount"
    | "isAllItemsSelected"
    | "selectionStatus"
    | "selectAll.progress"
    | "selectAll.pending"
    | "currentPage"
    | "pageSize"
    | "attr.dynamicPage"
    | "attr.dynamicPageSize"
    | "attr.totalCountValue"
    | "attr.dynamicItemCount";
export type DsAction = "setPage" | "setLimit" | "select" | "selectAll" | "clearSelection";

export interface Row {
    id: string;
    name: string;
    amount: number;
}

export interface AttrValue {
    status: string;
    readOnly: boolean;
    value: number | null;
}

/** Opens the datasource harness page once its first page of items has loaded and the harness went quiet. */
export async function openDatasourceHarness(): Promise<{ page: Page; harness: Harness<DsAtom, DsAction> }> {
    const page = await openPage("/p/datasource-harness");
    const harness = await openHarness<DsAtom, DsAction>(page, "datasource", { timeoutMs: 40_000 });
    await harness.waitFor("itemCount", count => count === 10, 30_000);
    await harness.waitForSettled(500);
    return { page, harness };
}

/**
 * Opens the datasource harness page whose data view object already has Page = 3 when it opens, once the grid shows
 * the last 5 items (offset 20) and the harness went quiet.
 */
export async function openDatasourceHarnessOnPage3(): Promise<{ page: Page; harness: Harness<DsAtom, DsAction> }> {
    const page = await openPage("/p/datasource-harness-page3");
    const harness = await openHarness<DsAtom, DsAction>(page, "datasource", { timeoutMs: 40_000 });
    await harness.waitFor("offset", offset => offset === 20, 30_000);
    await harness.waitFor("itemCount", count => count === 5, 30_000);
    await harness.waitForSettled(1_000);
    return { page, harness };
}

/**
 * Opens a datasource harness page that binds the page size attribute (`dynamicPageSize`), once the harness went
 * quiet. It waits for no item count, because without a page size the grid may load nothing.
 */
export async function openPageSizeHarness(
    path: "/p/datasource-harness-page-size" | "/p/datasource-harness-page-size-5"
): Promise<{ page: Page; harness: Harness<DsAtom, DsAction> }> {
    const page = await openPage(path);
    const harness = await openHarness<DsAtom, DsAction>(page, "datasource", { timeoutMs: 40_000 });
    await harness.waitFor("ds.status", status => status === "available", 30_000);
    await harness.waitForSettled(1_000);
    return { page, harness };
}

/**
 * Opens the datasource harness page over the EmployeeDB module's employees (sorted by `_id`), once its first page
 * of items has loaded and the harness went quiet.
 */
export async function openEmployeeHarness(): Promise<{ page: Page; harness: Harness<DsAtom, DsAction> }> {
    const page = await openPage("/p/employee-harness");
    const harness = await openHarness<DsAtom, DsAction>(page, "employees", { timeoutMs: 40_000 });
    await harness.waitFor("itemCount", count => count === 10, 30_000);
    await harness.waitForSettled(500);
    return { page, harness };
}

/**
 * Records the `amount` (the limit) of every retrieve of Items (sorted by Name) that the run's browser context sends
 * from now on, including those of pages opened later. Call `stop` when done.
 */
export async function recordItemRetrieveAmounts(): Promise<{ amounts: Array<number | null>; stop(): void }> {
    const context = await sharedContext();
    const amounts: Array<number | null> = [];
    const onRequest = (request: Request): void => {
        if (!new URL(request.url()).pathname.startsWith("/xas/")) return;
        const options = (
            JSON.parse(request.postData() ?? "{}") as { options?: { amount?: number | null; sort?: unknown } }
        ).options;
        if (JSON.stringify(options?.sort) === JSON.stringify([["Name", "asc"]])) {
            amounts.push(options?.amount ?? null);
        }
    };
    context.on("request", onRequest);
    return { amounts, stop: () => context.off("request", onRequest) };
}

export function names(rows: unknown): string[] {
    return (rows as Row[]).map(row => row.name);
}
