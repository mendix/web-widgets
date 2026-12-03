import type { Page } from "playwright";
import { openHarness, type Harness } from "../../lib/harness.ts";
import { openPage } from "../../lib/session.ts";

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
    | "attr.dynamicPage"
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

export function names(rows: unknown): string[] {
    return (rows as Row[]).map(row => row.name);
}
