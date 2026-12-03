import { afterEach, describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { FakeRuntime, RuntimeOptions } from "./fakeRuntime";
import DatasourceHarness from "../src/DatasourceHarness";
import type { HarnessHandle } from "../src/harness/recorder";

let screen: RenderResult | undefined;
let nameCount = 0;

afterEach(async () => {
    await screen?.unmount();
    screen = undefined;
});

async function mount(options?: RuntimeOptions): Promise<{ rt: FakeRuntime; harness: HarnessHandle }> {
    nameCount += 1;
    const rt = new FakeRuntime(`ds${nameCount}`, options);
    const initial = rt.props;
    screen = await render(<DatasourceHarness {...initial} />);
    rt.onProps(props => screen!.rerender(<DatasourceHarness {...props} />));
    // The widget asks for data while it renders, so the answer can arrive before the listener is attached.
    if (rt.props !== initial) {
        screen.rerender(<DatasourceHarness {...rt.props} />);
    }
    const harness = window.__harness![rt.harnessName];
    await expect.poll(() => harness.ready).toBe(true);
    await expect.poll(() => harness.snapshot()["ds.status"]).toBe("available");
    return { rt, harness };
}

function history(harness: HarnessHandle, atom: string): unknown[] {
    return harness.log.filter(entry => entry.atom === atom).map(entry => entry.value);
}

function ids(rt: FakeRuntime, from: number, to: number): string[] {
    return rt.rows.slice(from, to).map(row => String(row.id));
}

describe("window.__harness contract", () => {
    test("registers under its name with the atoms and actions it offers", async () => {
        const { rt, harness } = await mount();

        expect(window.__harness![rt.harnessName]).toBe(harness);
        expect(harness.atoms).toEqual(
            expect.arrayContaining(["ds.items", "itemCount", "totalCount", "offset", "limit", "currentPage"])
        );
        expect(harness.actions).toEqual(
            expect.arrayContaining(["setLimit", "setOffset", "setPage", "requestTotalCount", "reload", "select"])
        );
        await expect.element(screen!.getByText(`${rt.harnessName}: available, 10 items, 0 selected`)).toBeVisible();
    });

    test("logs the first value of every atom, then each change", async () => {
        const { harness } = await mount();

        const firstEntries = new Set(harness.log.map(entry => entry.atom));
        expect([...firstEntries].sort()).toEqual([...harness.atoms].sort());
        expect(history(harness, "ds.status")).toEqual(["loading", "available"]);
        expect(history(harness, "itemCount")).toEqual([-1, 10]);
        expect(history(harness, "limit")).toEqual(["Infinity", 10]);
    });

    test("log entries are ordered by seq and time", async () => {
        const { harness } = await mount();
        await harness.call("setPage", 1);
        await expect.poll(() => harness.snapshot().offset).toBe(10);

        const seqs = harness.log.map(entry => entry.seq);
        const times = harness.log.map(entry => entry.t);
        expect(seqs).toEqual([...seqs].sort((a, b) => a - b));
        expect(new Set(seqs).size).toBe(seqs.length);
        expect(times).toEqual([...times].sort((a, b) => a - b));
        const statusAvailable = harness.log.findIndex(e => e.atom === "ds.status" && e.value === "available");
        const offsetTen = harness.log.findIndex(e => e.atom === "offset" && e.value === 10);
        expect(statusAvailable).toBeGreaterThan(-1);
        expect(offsetTen).toBeGreaterThan(statusAvailable);
    });

    test("values are JSON-safe: undefined is null, Infinity is a string", async () => {
        const { rt, harness } = await mount({ overrides: { pageSize: 0 } });

        expect(JSON.parse(JSON.stringify(harness.log))).toEqual(harness.log);
        expect(rt.calls).toContainEqual(["setLimit", 0]);
        expect(history(harness, "hasMoreItems")[0]).toBeNull();
        expect(harness.snapshot()["ds.items"]).toEqual([]);

        await harness.call("setLimit", Infinity);
        await expect.poll(() => harness.snapshot().limit).toBe("Infinity");
        expect(harness.snapshot()["ds.items"]).toEqual(ids(rt, 0, 25));
    });

    test("counts each new props object it receives", async () => {
        const { harness } = await mount();
        const before = harness.props;

        harness.call("setPage", 2);
        await expect.poll(() => harness.snapshot().offset).toBe(20);

        expect(harness.props).toBe(before + 1);
    });

    test("reset clears the log but keeps the state and the sequence", async () => {
        const { harness } = await mount();
        const lastSeq = harness.log.at(-1)!.seq;

        harness.reset();

        expect(harness.log).toEqual([]);
        expect(harness.snapshot().itemCount).toBe(10);
        harness.call("setPage", 1);
        await expect.poll(() => history(harness, "offset")).toEqual([10]);
        expect(harness.log[0].seq).toBeGreaterThan(lastSeq);
    });

    test("an unknown action throws", async () => {
        const { harness } = await mount();

        expect(() => harness.call("noSuchAction")).toThrow('has no action "noSuchAction"');
    });

    test("stops recording on unmount", async () => {
        const { harness } = await mount();
        await screen!.unmount();
        screen = undefined;

        expect(harness.ready).toBe(false);
    });
});

describe("datasource and pagination", () => {
    test("first load: page size limit, total count requested for paging buttons", async () => {
        const { rt, harness } = await mount();

        expect(rt.calls).toContainEqual(["setLimit", 10]);
        expect(rt.calls).toContainEqual(["requestTotalCount", true]);
        expect(harness.snapshot()).toMatchObject({
            "ds.items": ids(rt, 0, 10),
            itemCount: 10,
            totalCount: 25,
            offset: 0,
            limit: 10,
            hasMoreItems: true,
            isAllItemsPresent: false,
            currentPage: 0,
            pageSize: 10,
            "pagination.visible": true
        });
        expect((harness.snapshot()["ds.rows"] as Array<{ amount: number }>)[0]).toMatchObject({ amount: 1 });
    });

    test("setPage moves the offset and the current page", async () => {
        const { rt, harness } = await mount();

        harness.call("setPage", 2);

        await expect.poll(() => harness.snapshot().currentPage).toBe(2);
        expect(rt.calls.at(-1)).toEqual(["setOffset", 20]);
        expect(harness.snapshot()).toMatchObject({ offset: 20, itemCount: 5, hasMoreItems: false });
        expect(history(harness, "currentPage")).toEqual([0, 2]);
    });

    test("setPageSize keeps the page index and changes the limit", async () => {
        const { harness } = await mount();
        harness.call("setPage", 1);
        await expect.poll(() => harness.snapshot().offset).toBe(10);

        harness.call("setPageSize", 5);

        await expect.poll(() => harness.snapshot().limit).toBe(5);
        expect(harness.snapshot()).toMatchObject({ pageSize: 5, offset: 5, currentPage: 1 });
    });

    test("requestTotalCount(false) drops the total count", async () => {
        const { harness } = await mount();

        harness.call("requestTotalCount", false);

        await expect.poll(() => harness.snapshot().totalCount).toBe(-1);
    });

    test("reload resolves once new props arrive", async () => {
        const { rt, harness } = await mount();
        const before = harness.props;

        await harness.call("reload");

        expect(rt.calls.at(-1)).toEqual(["reload"]);
        expect(harness.props).toBe(before + 1);
    });

    test("load more pagination grows the limit", async () => {
        const { harness } = await mount({ overrides: { pagination: "loadMore" } });

        harness.call("setPage", 2);

        await expect.poll(() => harness.snapshot().limit).toBe(20);
        expect(harness.snapshot()).toMatchObject({ offset: 0, itemCount: 20, currentPage: 2 });
    });

    test("dynamic pagination: attributes drive the page and receive counts", async () => {
        const { rt, harness } = await mount({
            attributes: { dynamicPage: 1, totalCountValue: undefined, dynamicItemCount: undefined }
        });
        await expect.poll(() => harness.snapshot()["attr.totalCountValue"]).toMatchObject({ value: 25 });
        expect(harness.snapshot()["attr.dynamicItemCount"]).toMatchObject({ value: 10 });

        rt.setAttribute("dynamicPage", 3);

        await expect.poll(() => harness.snapshot().offset).toBe(20);
        expect(harness.snapshot()).toMatchObject({ dynamicPage: 2, currentPage: 2 });
        harness.call("setPage", 0);
        await expect.poll(() => harness.snapshot()["attr.dynamicPage"]).toMatchObject({ value: 1 });
    });
});

describe("selection", () => {
    test("select, select page and clear go through the selection value", async () => {
        const { rt, harness } = await mount();
        const [first] = ids(rt, 0, 1);

        harness.call("select", first);
        await expect.poll(() => harness.snapshot().selectedCount).toBe(1);
        expect(harness.snapshot()).toMatchObject({
            "selection.ids": [first],
            "counter.selectedCountText": "1 row selected",
            "counter.isTopCounterVisible": true,
            selectionStatus: "some"
        });

        harness.call("selectPage");
        await expect.poll(() => harness.snapshot().selectedCount).toBe(10);
        expect(harness.snapshot()).toMatchObject({
            isCurrentPageSelected: true,
            isAllItemsSelected: false,
            selectionStatus: "all",
            "selectAll.barVisible": true,
            "selectAll.selectAllLabel": "Select all 25 rows in the data source"
        });

        harness.call("clearSelection");
        await expect.poll(() => harness.snapshot().selectedCount).toBe(0);
        expect(harness.snapshot()["selectAll.barVisible"]).toBe(false);
    });

    test("select all pages selects every row while the main gate keeps the current page", async () => {
        const { rt, harness } = await mount();

        harness.call("selectAll");

        await expect.poll(() => harness.snapshot().isAllItemsSelected).toBe(true);
        expect(harness.snapshot()).toMatchObject({
            selectedCount: 25,
            "selectAll.clearBtnVisible": true,
            "selectAll.selectionStatus": "All 25 rows selected.",
            offset: 0,
            limit: 10
        });
        expect(rt.calls).toContainEqual(["setLimit", 1024]);
        expect(history(harness, "limit")).not.toContain(1024);
        expect(history(harness, "selectAll.progress")).toContainEqual(expect.objectContaining({ inProgress: true }));
        expect(harness.snapshot()["selectAll.progress"]).toMatchObject({ inProgress: false });
    });

    test("single selection selects one row and has no multi counts", async () => {
        const { rt, harness } = await mount({ selection: "Single" });
        const [, second] = ids(rt, 0, 2);

        harness.call("select", second);

        await expect.poll(() => harness.snapshot()["selection.ids"]).toEqual([second]);
        expect(harness.snapshot()).toMatchObject({ selectedCount: -1, "selectAll.canExecute": false });
    });

    test("without selection the selection atoms stay empty", async () => {
        const { harness } = await mount({ selection: "None" });

        expect(harness.snapshot()).toMatchObject({ "selection.ids": null, selectedCount: -1, selectionStatus: null });
    });
});

describe("click action", () => {
    test("executeClick runs the on click action for that row", async () => {
        const { rt, harness } = await mount();
        const [, , third] = ids(rt, 0, 3);

        const result = harness.call("executeClick", third);

        expect(result).toEqual({ clickTrigger: "single", canExecute: true, isExecuting: false });
        expect(rt.clicks).toEqual([third]);
    });

    test("executeClick on a row that is not loaded throws", async () => {
        const { rt, harness } = await mount();
        const [outside] = ids(rt, 20, 21);

        expect(() => harness.call("executeClick", outside)).toThrow("No item");
        expect(rt.clicks).toEqual([]);
    });
});

describe("values panel", () => {
    function entry(atom: string): HTMLElement | null {
        return document.querySelector(`[data-atom="${atom}"]`);
    }

    test("shows a value that changed, marks it, and lists the change", async () => {
        const { harness } = await mount();
        const offset = (): HTMLElement | null => entry("offset");
        await expect.poll(() => offset()?.textContent).toContain('"offset": 0');
        expect(offset()!.classList).not.toContain("widget-harness-values__entry--changed");

        harness.call("setPage", 1);

        await expect.poll(() => offset()?.textContent).toContain('"offset": 10');
        expect(offset()!.classList).toContain("widget-harness-values__entry--changed");
        const changes = screen!.getByRole("list", { name: "Last changes" });
        await expect.poll(() => changes.element().textContent).toContain("offset 0 → 10");
    });

    test("is not rendered when showValues is off", async () => {
        await mount({ overrides: { showValues: false } });

        expect(screen!.getByRole("region", { name: "Harness values" }).query()).toBeNull();
        expect(entry("offset")).toBeNull();
    });
});
