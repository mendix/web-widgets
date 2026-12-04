import { comparer, reaction, untracked } from "mobx";
import { ValuesView } from "./values-view";

export interface HarnessLogEntry {
    seq: number;
    t: number;
    atom: string;
    value: unknown;
}

/** The `window.__harness[name]` contract shared by all harness widgets. */
export interface HarnessHandle {
    ready: boolean;
    atoms: string[];
    actions: string[];
    log: HarnessLogEntry[];
    props: number;
    snapshot(): Record<string, unknown>;
    call(action: string, ...args: unknown[]): unknown;
    reset(): void;
}

declare global {
    interface Window {
        __harness?: Record<string, HarnessHandle>;
    }
}

export type AtomReaders = Record<string, () => unknown>;
export type HarnessActions = Record<string, (...args: unknown[]) => unknown>;

/**
 * Converts a value to what JSON can carry, so the log reads the same through
 * `page.evaluate`, `JSON.stringify` and a file: `undefined` becomes `null`,
 * non-finite numbers become their names ("Infinity", "NaN").
 */
export function jsonSafe(value: unknown): unknown {
    if (value === undefined || value === null) return null;
    if (typeof value === "number") return Number.isFinite(value) ? value : String(value);
    if (typeof value === "string" || typeof value === "boolean") return value;
    if (Array.isArray(value)) return value.map(jsonSafe);
    if (typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, jsonSafe(v)]));
    }
    return String(value);
}

export class HarnessRecorder {
    readonly handle: HarnessHandle;
    readonly view = new ValuesView();
    private seq = 0;
    private disposers: Array<() => void> = [];

    constructor(
        public readonly name: string,
        private readers: AtomReaders,
        actions: HarnessActions
    ) {
        const log: HarnessLogEntry[] = [];
        this.handle = {
            ready: false,
            atoms: Object.keys(readers),
            actions: Object.keys(actions),
            log,
            props: 0,
            snapshot: () => this.snapshot(),
            call: (action, ...args) => {
                const fn = actions[action];
                if (!fn) {
                    throw new Error(`Harness "${name}" has no action "${action}"`);
                }
                return fn(...args);
            },
            reset: () => {
                log.splice(0, log.length);
            }
        };
        window.__harness ??= {};
        window.__harness[name] = this.handle;
    }

    /** Reads an atom inside the caller's tracking context. */
    read(atom: string): unknown {
        return jsonSafe(this.readers[atom]?.());
    }

    countProps(): void {
        this.handle.props += 1;
    }

    /** Starts one reaction per atom. The first entry of each atom is its value at start. */
    start(): () => void {
        for (const [atom, read] of Object.entries(this.readers)) {
            this.disposers.push(
                reaction(
                    () => jsonSafe(read()),
                    value => this.record(atom, value),
                    { fireImmediately: true, equals: comparer.structural, name: `[harness] ${atom}` }
                )
            );
        }
        this.handle.ready = true;
        return () => this.stop();
    }

    private stop(): void {
        this.handle.ready = false;
        this.disposers.forEach(dispose => dispose());
        this.disposers = [];
    }

    private record(atom: string, value: unknown): void {
        this.seq += 1;

        this.handle.log.push({ seq: this.seq, t: performance.now(), atom, value });
        this.view.record(this.seq, atom, value);
    }

    private snapshot(): Record<string, unknown> {
        return untracked(() =>
            Object.fromEntries(Object.entries(this.readers).map(([atom, read]) => [atom, jsonSafe(read())]))
        );
    }
}
