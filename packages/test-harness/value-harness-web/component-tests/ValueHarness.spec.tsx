import { afterEach, describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { FakeRuntime, Host } from "./fake-runtime";
import type { HarnessHandle } from "../src/harness/recorder";

let screen: RenderResult | undefined;

afterEach(async () => {
    await screen?.unmount();
    screen = undefined;
    sessionStorage.clear();
});

async function mount(runtime = new FakeRuntime()): Promise<{ runtime: FakeRuntime; h: HarnessHandle }> {
    screen = await render(<Host runtime={runtime} />);
    await expect.poll(() => window.__harness?.value?.ready).toBe(true);
    return { runtime, h: window.__harness!.value };
}

function latest(h: HarnessHandle, atom: string): unknown {
    return h.log.filter(e => e.atom === atom).at(-1)?.value;
}

function history(h: HarnessHandle, atom: string): unknown[] {
    return h.log.filter(e => e.atom === atom).map(e => e.value);
}

describe("window.__harness contract", () => {
    test("publishes the handle under the harness name with its atoms and actions", async () => {
        const { h } = await mount();

        expect(h.atoms).toEqual(
            expect.arrayContaining([
                "stringAttr",
                "decimalAttr",
                "enumAttr",
                "expression",
                "action",
                "datasource",
                "datasource.items",
                "categoryOptions",
                "query",
                "filter.text",
                "filter.number",
                "filter.date",
                "filter.enum",
                "filter.ref",
                "filter.combined",
                "sort.store",
                "sort.host"
            ])
        );
        expect(h.actions).toEqual(
            expect.arrayContaining([
                "setValue",
                "setTextValue",
                "executeAction",
                "clearFilters",
                "setTextFilter",
                "typeTextFilter",
                "setNumberFilter",
                "setDateFilter",
                "selectEnumOptions",
                "selectRefOptions",
                "setSort"
            ])
        );
        expect(h.props).toBeGreaterThanOrEqual(1);
    });

    test("logs each atom once at start, with increasing seq, and keeps the log JSON-safe", async () => {
        const { h } = await mount();

        for (const atom of h.atoms) {
            expect(
                h.log.some(e => e.atom === atom),
                atom
            ).toBe(true);
        }
        const seqs = h.log.map(e => e.seq);
        expect(seqs).toEqual([...seqs].sort((a, b) => a - b));
        expect(new Set(seqs).size).toBe(seqs.length);
        expect(JSON.parse(JSON.stringify(h.log))).toEqual(h.log);
        expect(latest(h, "decimalAttr")).toMatchObject({ value: "1.5", displayValue: "1.5" });
        expect(latest(h, "datasource.items")).toEqual(["Item 1", "Item 2", "Item 3"]);
        expect(latest(h, "enumAttr")).toMatchObject({ value: "active", universe: ["active", "inactive"] });
    });

    test("snapshot returns the latest value of every atom", async () => {
        const { h } = await mount();

        const snapshot = h.snapshot();

        expect(Object.keys(snapshot).sort()).toEqual([...h.atoms].sort());
        expect(snapshot.stringAttr).toEqual(latest(h, "stringAttr"));
    });

    test("setValue reaches the attribute and the next props are counted and logged", async () => {
        const { runtime, h } = await mount();
        const propsBefore = h.props;

        h.call("setValue", "string", "world");
        h.call("setValue", "decimal", "2.25");

        expect(runtime.setValueCalls).toEqual([
            ["string", "world"],
            ["decimal", "2.25"]
        ]);
        await expect.poll(() => latest(h, "decimalAttr")).toMatchObject({ value: "2.25" });
        expect(latest(h, "stringAttr")).toMatchObject({ value: "world", displayValue: "world" });
        expect(h.props).toBeGreaterThan(propsBefore);
    });

    test("an atom that keeps its value on new props gets no new entry", async () => {
        const { runtime, h } = await mount();
        const entries = history(h, "stringAttr").length;
        const propsBefore = h.props;

        runtime.update({ expression: "expr 2" });

        await expect.poll(() => latest(h, "expression")).toEqual({ status: "available", value: "expr 2" });
        expect(h.props).toBe(propsBefore + 1);
        expect(history(h, "stringAttr")).toHaveLength(entries);
    });

    test("executeAction runs the action only when it can execute", async () => {
        const { runtime, h } = await mount();

        expect(h.call("executeAction")).toEqual({ executed: true });
        await expect.poll(() => runtime.executed).toBe(1);

        runtime.update({ canExecute: false });
        await expect.poll(() => latest(h, "action")).toEqual({ canExecute: false, isExecuting: false });

        expect(h.call("executeAction")).toEqual({ executed: false });
        expect(runtime.executed).toBe(1);
    });

    test("reset clears the log, keeps state, and seq keeps increasing", async () => {
        const { h } = await mount();
        const lastSeq = h.log.at(-1)!.seq;
        const before = h.snapshot();

        h.reset();

        expect(h.log).toEqual([]);
        expect(h.snapshot()).toEqual(before);
        h.call("setValue", "string", "after reset");
        await expect.poll(() => h.log.find(e => e.atom === "stringAttr")?.seq).toBeGreaterThan(lastSeq);
    });

    test("call with an unknown action throws and names the known actions", async () => {
        const { h } = await mount();

        expect(() => h.call("nope")).toThrow(/Unknown action "nope".*setTextFilter/);
    });

    test("unmounting removes the handle", async () => {
        await mount();

        await screen!.unmount();
        screen = undefined;

        expect(window.__harness?.value).toBeUndefined();
    });
});

describe("filters send their condition to the data source", () => {
    test("text filter", async () => {
        const { h } = await mount();

        h.call("setTextFilter", "contains", "Item 1");

        const expected = 'contains(name, "Item 1")';
        expect(latest(h, "filter.text")).toMatchObject({ fn: "contains", value: "Item 1", condition: expected });
        expect(latest(h, "filter.combined")).toBe(expected);
        await expect.poll(() => (latest(h, "datasource") as { filter: string }).filter).toBe(expected);
    });

    test("typed text reaches the filter after the input delay", async () => {
        const { h } = await mount();

        h.call("typeTextFilter", "Item");

        expect(latest(h, "filter.text")).toMatchObject({ input: "Item", condition: null });
        await expect.poll(() => latest(h, "filter.combined")).toBe('contains(name, "Item")');
    });

    test("number filter", async () => {
        const { h } = await mount();

        h.call("setNumberFilter", "greater", "15");

        await expect.poll(() => (latest(h, "datasource") as { filter: string }).filter).toBe(">(amount, 15)");
    });

    test("date filter", async () => {
        const { h } = await mount();

        h.call("setDateFilter", "equal", "2026-02-01T00:00:00.000Z");

        await expect.poll(() => latest(h, "filter.combined")).toBe("day:=(date, 2026-02-01T00:00:00.000Z)");
    });

    test("enumeration filter", async () => {
        const { h } = await mount();

        h.call("selectEnumOptions", ["active", "inactive"]);

        expect(latest(h, "filter.enum")).toMatchObject({ selected: ["active", "inactive"] });
        await expect.poll(() => latest(h, "filter.combined")).toBe('or(=(status, "active"), =(status, "inactive"))');
    });

    test("reference filter selects options by caption", async () => {
        const { h } = await mount();
        await expect.poll(() => (latest(h, "filter.ref") as { options: string[] }).options).toEqual(["Books", "Music"]);

        h.call("selectRefOptions", ["Music"]);

        await expect.poll(() => latest(h, "filter.combined")).toBe('contains(category, ref("Music"))');
        expect(latest(h, "filter.ref")).toMatchObject({ selected: ["Music"] });
        expect(() => h.call("selectRefOptions", ["Films"])).toThrow(/No category option "Films"/);
    });

    test("filters combine with and, and clearFilters removes them all", async () => {
        const { h } = await mount();

        h.call("setTextFilter", "contains", "Item");
        h.call("selectEnumOptions", ["active"]);
        await expect
            .poll(() => (latest(h, "datasource") as { filter: string }).filter)
            .toBe('and(contains(name, "Item"), =(status, "active"))');

        h.call("clearFilters");

        await expect.poll(() => (latest(h, "datasource") as { filter: unknown }).filter).toBeNull();
        expect(latest(h, "filter.combined")).toBeNull();
    });

    test("with filterSavesToAttributes the text filter writes the string attribute and runs the action", async () => {
        const { runtime, h } = await mount(new FakeRuntime({ filterSavesToAttributes: true }));

        h.call("setTextFilter", "contains", "saved");

        await expect.poll(() => latest(h, "stringAttr")).toMatchObject({ value: "saved" });
        expect(runtime.executed).toBe(1);
    });

    test("without filterSavesToAttributes the filter leaves the attributes alone", async () => {
        const { runtime, h } = await mount();

        h.call("setTextFilter", "contains", "not saved");

        await expect.poll(() => latest(h, "filter.combined")).toBe('contains(name, "not saved")');
        expect(runtime.setValueCalls).toEqual([]);
        expect(runtime.executed).toBe(0);
    });
});

describe("sort", () => {
    test("setSort goes through the sort store and host to the data source", async () => {
        const { h } = await mount();

        h.call("setSort", ["amount", "desc"], ["name", "asc"]);

        const expected = [
            ["amount", "desc"],
            ["name", "asc"]
        ];
        expect(latest(h, "sort.store")).toMatchObject({ sortOrder: expected });
        expect(latest(h, "sort.host")).toEqual(expected);
        await expect.poll(() => (latest(h, "datasource") as { sortOrder: unknown }).sortOrder).toEqual(expected);
    });

    test("setSort rejects unknown attributes and directions", async () => {
        const { h } = await mount();

        expect(() => h.call("setSort", ["price", "asc"])).toThrow(/Unknown attribute "price"/);
        expect(() => h.call("setSort", ["name", "up"])).toThrow(/"asc" or "desc"/);
    });
});

describe("query", () => {
    test("setLimit and setOffset reach the data source", async () => {
        const { h } = await mount();

        h.call("setLimit", 2);
        await expect.poll(() => latest(h, "datasource")).toMatchObject({ limit: 2 });

        h.call("setOffset", 1);
        await expect.poll(() => latest(h, "query")).toMatchObject({ offset: 1 });
    });
});

describe("values panel", () => {
    function entry(atom: string): HTMLElement | null {
        return document.querySelector(`[data-atom="${atom}"]`);
    }

    test("shows a value that changed, marks it, and lists the change", async () => {
        const { runtime } = await mount();
        const expression = (): HTMLElement | null => entry("expression");
        await expect.poll(() => expression()?.textContent).toContain('"value": "expr 1"');
        expect(expression()!.classList).not.toContain("widget-harness-values__entry--changed");

        runtime.update({ expression: "expr 2" });

        await expect.poll(() => expression()?.textContent).toContain('"value": "expr 2"');
        expect(expression()!.classList).toContain("widget-harness-values__entry--changed");
        const changes = screen!.getByRole("list", { name: "Last changes" });
        await expect.poll(() => changes.element().textContent).toContain('expression value: "expr 1" → "expr 2"');
    });

    test("is not rendered when showValues is off", async () => {
        await mount(new FakeRuntime({ showValues: false }));

        expect(screen!.getByRole("region", { name: "Harness values" }).query()).toBeNull();
        expect(entry("expression")).toBeNull();
    });
});
