import type { Page } from "playwright";
import type { LogEntry } from "./contract.ts";

export type { HarnessContract, LogEntry } from "./contract.ts";

export interface OpenHarnessOptions {
    /** How long to wait for `window.__harness[name].ready`. Default 30 000 ms: the first page open of a run is slow. */
    timeoutMs?: number;
}

export interface Harness<Atom extends string = string, Action extends string = string> {
    readonly name: string;
    readonly atoms: readonly Atom[];
    readonly actions: readonly Action[];
    /** Calls a store action in the page and returns its (awaited) result. */
    call(action: Action, ...args: unknown[]): Promise<unknown>;
    /** The atom's value in its last log entry, or its value in `snapshot()` when the log has none (after `reset`). */
    latest(atom: Atom): Promise<unknown>;
    /** The atom's values in the log, oldest first. */
    history(atom: Atom): Promise<unknown[]>;
    /**
     * Resolves with the atom's first value logged after this call that matches `predicate` (any value without one).
     * Values logged before the call never count.
     */
    next(atom: Atom, predicate?: (value: unknown) => boolean, timeoutMs?: number): Promise<unknown>;
    /**
     * Resolves with the atom's current value as soon as it matches `predicate`: at once when `latest` already
     * matches, otherwise when a matching value is logged.
     */
    waitFor(atom: Atom, predicate: (value: unknown) => boolean, timeoutMs?: number): Promise<unknown>;
    /** Resolves once neither the log nor the props count has changed for `quietMs`. */
    waitForSettled(quietMs?: number, timeoutMs?: number): Promise<void>;
    reset(): Promise<void>;
    snapshot(): Promise<Record<string, unknown>>;
    /** The whole log, oldest first. */
    log(): Promise<LogEntry[]>;
    /** Number of props updates the harness received from Mendix. */
    props(): Promise<number>;
}

const POLL_MS = 20;

export async function openHarness<Atom extends string = string, Action extends string = string>(
    page: Page,
    name: string,
    { timeoutMs = 30_000 }: OpenHarnessOptions = {}
): Promise<Harness<Atom, Action>> {
    try {
        await page.waitForFunction(n => window.__harness?.[n]?.ready === true, name, { timeout: timeoutMs });
    } catch (error) {
        const found = await page
            .evaluate(() => Object.entries(window.__harness ?? {}).map(([n, h]) => `${n} (ready: ${h?.ready})`))
            .catch(() => []);
        throw new Error(
            `Harness "${name}" was not ready within ${timeoutMs} ms on ${page.url()}. ` +
                `Harnesses on the page: ${found.length ? found.join(", ") : "none"}.`,
            { cause: error }
        );
    }

    const { atoms, actions } = await page.evaluate(n => {
        const h = window.__harness![n]!;
        return { atoms: [...h.atoms], actions: [...h.actions] };
    }, name);

    const checkAtom = (atom: string): void => {
        if (!atoms.includes(atom)) {
            throw new Error(`Harness "${name}" records no atom "${atom}". It records: ${atoms.join(", ")}.`);
        }
    };

    const entriesAfter = (atom: string | null, since: number): Promise<LogEntry[]> =>
        page.evaluate(
            ({ n, atom, since }) =>
                window.__harness![n]!.log.filter(e => e.seq > since && (atom === null || e.atom === atom)),
            { n: name, atom, since }
        );

    const harness: Harness<Atom, Action> = {
        name,
        atoms: atoms as Atom[],
        actions: actions as Action[],

        async call(action, ...args) {
            if (!actions.includes(action)) {
                throw new Error(`Harness "${name}" has no action "${action}". It has: ${actions.join(", ")}.`);
            }
            return page.evaluate(({ n, action, args }) => window.__harness![n]!.call(action, ...args), {
                n: name,
                action,
                args
            });
        },

        async latest(atom) {
            checkAtom(atom);
            const entries = await entriesAfter(atom, -Infinity);
            if (entries.length > 0) {
                return entries[entries.length - 1].value;
            }
            return (await harness.snapshot())[atom];
        },

        async history(atom) {
            checkAtom(atom);
            return (await entriesAfter(atom, -Infinity)).map(e => e.value);
        },

        async next(atom, predicate = () => true, timeoutMs = 5_000) {
            checkAtom(atom);
            const since = await page.evaluate(
                n => window.__harness![n]!.log.reduce((max, e) => Math.max(max, e.seq), -Infinity),
                name
            );
            const seen: unknown[] = [];
            const deadline = Date.now() + timeoutMs;
            let cursor = since;
            for (;;) {
                for (const entry of await entriesAfter(atom, cursor)) {
                    cursor = entry.seq;
                    seen.push(entry.value);
                    if (predicate(entry.value)) {
                        return entry.value;
                    }
                }
                if (Date.now() > deadline) {
                    throw new Error(
                        `Harness "${name}": no matching value of "${atom}" within ${timeoutMs} ms. ` +
                            `Values logged meanwhile: ${JSON.stringify(seen)}.`
                    );
                }
                await delay(POLL_MS);
            }
        },

        async waitFor(atom, predicate, timeoutMs = 5_000) {
            checkAtom(atom);
            const deadline = Date.now() + timeoutMs;
            for (;;) {
                const value = await harness.latest(atom);
                if (predicate(value)) {
                    return value;
                }
                if (Date.now() > deadline) {
                    throw new Error(
                        `Harness "${name}": "${atom}" did not match within ${timeoutMs} ms. Last value: ${JSON.stringify(value)}.`
                    );
                }
                await delay(POLL_MS);
            }
        },

        async waitForSettled(quietMs = 300, timeoutMs = 10_000) {
            const fingerprint = (): Promise<string> =>
                page.evaluate(n => {
                    const h = window.__harness![n]!;
                    return `${h.log.length}:${h.log.at(-1)?.seq}:${h.props}`;
                }, name);
            const deadline = Date.now() + timeoutMs;
            let last = await fingerprint();
            let quietSince = Date.now();
            while (Date.now() - quietSince < quietMs) {
                if (Date.now() > deadline) {
                    throw new Error(`Harness "${name}" did not settle (${quietMs} ms quiet) within ${timeoutMs} ms.`);
                }
                await delay(POLL_MS);
                const current = await fingerprint();
                if (current !== last) {
                    last = current;
                    quietSince = Date.now();
                }
            }
        },

        async reset() {
            await page.evaluate(n => window.__harness![n]!.reset(), name);
        },

        async snapshot() {
            return page.evaluate(n => window.__harness![n]!.snapshot(), name);
        },

        async log() {
            return entriesAfter(null, -Infinity);
        },

        async props() {
            return page.evaluate(n => window.__harness![n]!.props, name);
        }
    };
    return harness;
}

function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
