import { describe, expect, test } from "vitest";
import { openHarness, type Harness } from "../lib/harness.ts";
import { openPage, sharedContext } from "../lib/session.ts";

type Atom = "count" | "label";
type Action = "increment" | "setLabel" | "setCountLater" | "burst" | "receiveProps" | "fail" | "double";

async function open(query = ""): Promise<Harness<Atom, Action>> {
    const page = await openPage(`/index.html${query}`);
    return openHarness<Atom, Action>(page, "fake");
}

describe("openHarness", () => {
    test("waits until the harness is ready", async () => {
        const page = await openPage("/index.html?readyAfter=1000");
        const harness = await openHarness(page, "fake");
        expect(await page.evaluate(() => window.__harness?.fake?.ready)).toBe(true);
        expect(harness.atoms).toEqual(["count", "label"]);
    });

    test("fails naming the harnesses on the page when the name is not there", async () => {
        const page = await openPage("/index.html?name=other");
        await expect(openHarness(page, "fake", { timeoutMs: 1_000 })).rejects.toThrow(
            /Harness "fake" was not ready within 1000 ms .*Harnesses on the page: other \(ready: (true|false)\)/
        );
    });
});

describe("call", () => {
    test("runs the action in the page and returns its result", async () => {
        const harness = await open();
        expect(await harness.call("increment", 5)).toBe(5);
        expect(await harness.call("increment", 2)).toBe(7);
        expect(await harness.snapshot()).toEqual({ count: 7, label: "initial" });
    });

    test("awaits a promise the action returns", async () => {
        const harness = await open();
        expect(await harness.call("double", 21)).toBe(42);
    });

    test("rejects an action the harness does not offer, before calling the page", async () => {
        const harness = await open();
        await expect(harness.call("nope" as Action)).rejects.toThrow(
            'Harness "fake" has no action "nope". It has: increment, setLabel'
        );
    });

    test("passes on an error the action throws", async () => {
        const harness = await open();
        await expect(harness.call("fail")).rejects.toThrow("fake failure");
    });
});

describe("latest and history", () => {
    test("read each atom's values from the log, oldest first", async () => {
        const harness = await open();
        await harness.call("increment");
        await harness.call("setLabel", "a");
        await harness.call("increment");
        expect(await harness.history("count")).toEqual([0, 1, 2]);
        expect(await harness.history("label")).toEqual(["initial", "a"]);
        expect(await harness.latest("count")).toBe(2);
        expect(await harness.latest("label")).toBe("a");
    });

    test("latest falls back to the snapshot when reset emptied the log", async () => {
        const harness = await open();
        await harness.call("increment", 3);
        await harness.reset();
        expect(await harness.history("count")).toEqual([]);
        expect(await harness.latest("count")).toBe(3);
    });

    test("reject an atom the harness does not record", async () => {
        const harness = await open();
        await expect(harness.latest("nope" as Atom)).rejects.toThrow(
            'Harness "fake" records no atom "nope". It records: count, label.'
        );
    });
});

describe("next", () => {
    test("resolves with the first later value that matches", async () => {
        const harness = await open();
        await harness.call("burst", 3, 50);
        expect(await harness.next("count", value => value === 3)).toBe(3);
    });

    test("ignores values logged before it was called", async () => {
        const harness = await open();
        await harness.call("increment");
        const next = harness.next("count", undefined, 2_000);
        await harness.call("setCountLater", 10, 200);
        expect(await next).toBe(10);
    });

    test("ignores other atoms", async () => {
        const harness = await open();
        const next = harness.next("count", undefined, 2_000);
        await harness.call("setLabel", "b");
        await harness.call("setCountLater", 4, 100);
        expect(await next).toBe(4);
    });

    test("times out, listing what it saw, when nothing matches", async () => {
        const harness = await open();
        await harness.call("burst", 2, 20);
        await expect(harness.next("count", value => value === 99, 500)).rejects.toThrow(
            'Harness "fake": no matching value of "count" within 500 ms. Values logged meanwhile: [1,2].'
        );
    });
});

describe("waitFor", () => {
    test("resolves at once when the current value already matches", async () => {
        const harness = await open();
        await harness.call("increment", 3);
        await harness.reset();
        expect(await harness.waitFor("count", value => value === 3, 100)).toBe(3);
    });

    test("waits for a later matching value", async () => {
        const harness = await open();
        await harness.call("setCountLater", 7, 200);
        expect(await harness.waitFor("count", value => value === 7, 2_000)).toBe(7);
    });

    test("times out with the last value", async () => {
        const harness = await open();
        await expect(harness.waitFor("count", value => value === 9, 300)).rejects.toThrow(
            'Harness "fake": "count" did not match within 300 ms. Last value: 0.'
        );
    });
});

describe("waitForSettled", () => {
    test("waits until a burst of changes has ended", async () => {
        const harness = await open();
        await harness.call("burst", 5, 100);
        await harness.waitForSettled(250);
        expect(await harness.history("count")).toEqual([0, 1, 2, 3, 4, 5]);
    });

    test("counts props updates as activity", async () => {
        const harness = await open();
        const started = Date.now();
        for (let i = 0; i < 4; i++) {
            setTimeout(() => harness.call("receiveProps"), i * 100);
        }
        await harness.waitForSettled(200);
        expect(Date.now() - started).toBeGreaterThanOrEqual(500);
        expect(await harness.props()).toBe(5);
    });

    test("fails when the harness never goes quiet", async () => {
        const harness = await open();
        await harness.call("burst", 50, 20);
        await expect(harness.waitForSettled(300, 600)).rejects.toThrow('Harness "fake" did not settle');
    });
});

describe("reset and log", () => {
    test("reset clears the log and keeps state", async () => {
        const harness = await open();
        await harness.call("increment", 2);
        await harness.reset();
        expect(await harness.log()).toEqual([]);
        expect(await harness.snapshot()).toEqual({ count: 2, label: "initial" });
        await harness.call("increment");
        expect(await harness.log()).toMatchObject([{ atom: "count", value: 3 }]);
    });
});

describe("session", () => {
    test("pages share one browser context, so they share cookies", async () => {
        const first = await openPage("/index.html");
        await first.evaluate(() => (document.cookie = "session=shared"));
        const second = await openPage("/index.html");
        expect(await second.evaluate(() => document.cookie)).toBe("session=shared");
        expect(first.context()).toBe(await sharedContext());
        expect(second.context()).toBe(first.context());
    });
});
