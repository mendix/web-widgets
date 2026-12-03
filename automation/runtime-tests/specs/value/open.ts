import type { Page } from "playwright";
import { openHarness, type Harness } from "../../lib/harness.ts";
import { openPage } from "../../lib/session.ts";

export type ValueAtom =
    | "stringAttr"
    | "decimalAttr"
    | "enumAttr"
    | "expression"
    | "action"
    | "datasource"
    | "datasource.items"
    | "filter.text"
    | "filter.number"
    | "filter.enum"
    | "filter.ref"
    | "filter.combined"
    | "sort.store"
    | "sort.host";
export type ValueAction =
    | "setValue"
    | "executeAction"
    | "setTextFilter"
    | "setNumberFilter"
    | "selectEnumOptions"
    | "selectRefOptions"
    | "clearFilters"
    | "setSort";

export interface ListState {
    status: string;
    itemCount: number | null;
    filter: string | null;
    sortOrder: unknown;
}

export const allItems = Array.from({ length: 25 }, (_, i) => `Item ${String(i + 1).padStart(2, "0")}`);

/** Opens the value harness page once its data source has loaded all 25 items and the harness went quiet. */
export async function openValueHarness(): Promise<{ page: Page; harness: Harness<ValueAtom, ValueAction> }> {
    const page = await openPage("/p/value-harness");
    const harness = await openHarness<ValueAtom, ValueAction>(page, "value", { timeoutMs: 40_000 });
    await harness.waitFor("datasource.items", items => Array.isArray(items), 30_000);
    await harness.waitForSettled(500);
    return { page, harness };
}

/** Waits for the data source's items that come with a filter or sort order other than the current one. */
export function nextItems(
    harness: Harness<ValueAtom, ValueAction>,
    predicate: (items: string[]) => boolean
): Promise<string[]> {
    return harness.next(
        "datasource.items",
        items => Array.isArray(items) && predicate(items as string[]),
        15_000
    ) as Promise<string[]>;
}
