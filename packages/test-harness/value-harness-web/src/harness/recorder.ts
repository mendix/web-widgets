import { comparer, reaction } from "mobx";
import { ValuesView } from "./values-view";

export interface LogEntry {
    seq: number;
    t: number;
    atom: string;
    value: unknown;
}

export interface HarnessHandle {
    ready: boolean;
    atoms: string[];
    actions: string[];
    log: LogEntry[];
    props: number;
    snapshot(): Record<string, unknown>;
    call(action: string, ...args: unknown[]): unknown;
    reset(): void;
}

export type ActionFn = (...args: unknown[]) => unknown;

declare global {
    interface Window {
        __harness?: Record<string, HarnessHandle>;
    }
}

export class Recorder {
    private seq = 0;
    private latest = new Map<string, unknown>();
    private actionFns = new Map<string, ActionFn>();
    readonly handle: HarnessHandle;
    readonly view = new ValuesView();

    constructor(public readonly name: string) {
        this.handle = {
            ready: false,
            atoms: [],
            actions: [],
            log: [],
            props: 0,
            snapshot: () => Object.fromEntries(this.latest),
            call: (action, ...args) => this.call(action, ...args),
            reset: () => {
                this.handle.log.length = 0;
            }
        };
    }

    publish(): () => void {
        const registry = (window.__harness ??= {});
        registry[this.name] = this.handle;
        return () => {
            this.handle.ready = false;
            if (registry[this.name] === this.handle) {
                delete registry[this.name];
            }
        };
    }

    /** Logs `read()` now and every time its JSON-safe value changes. */
    track(atom: string, read: () => unknown): () => void {
        if (!this.handle.atoms.includes(atom)) {
            this.handle.atoms.push(atom);
        }
        return reaction(
            () => jsonSafe(safeRead(read)),
            value => this.push(atom, value),
            { fireImmediately: true, equals: comparer.structural }
        );
    }

    addActions(actions: Record<string, ActionFn>): () => void {
        for (const [key, fn] of Object.entries(actions)) {
            this.actionFns.set(key, fn);
        }
        this.handle.actions = [...this.actionFns.keys()];
        return () => {
            for (const key of Object.keys(actions)) {
                this.actionFns.delete(key);
            }
            this.handle.actions = [...this.actionFns.keys()];
        };
    }

    countPropsUpdate(): void {
        this.handle.props += 1;
    }

    private push(atom: string, value: unknown): void {
        this.latest.set(atom, value);
        this.handle.log.push({ seq: ++this.seq, t: Date.now(), atom, value });
        this.view.record(this.seq, atom, value);
    }

    private call(action: string, ...args: unknown[]): unknown {
        const fn = this.actionFns.get(action);
        if (!fn) {
            throw new Error(`Unknown action "${action}". Known actions: ${this.handle.actions.join(", ")}`);
        }
        return jsonSafe(fn(...args));
    }
}

function safeRead(read: () => unknown): unknown {
    try {
        return read();
    } catch (e) {
        return { error: e instanceof Error ? e.message : String(e) };
    }
}

/** Plain JSON copy: Big and Date become strings, undefined becomes null, functions are dropped. */
export function jsonSafe(value: unknown): unknown {
    if (value === undefined || value === null) {
        return null;
    }
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
    }
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : String(value);
    }
    if (typeof value === "string" || typeof value === "boolean") {
        return value;
    }
    if (typeof value === "bigint") {
        return value.toString();
    }
    if (typeof value === "function" || typeof value === "symbol") {
        return null;
    }
    if (Array.isArray(value)) {
        return value.map(jsonSafe);
    }
    if (value instanceof Set) {
        return [...value].map(jsonSafe);
    }
    if (isBigLike(value)) {
        return value.toString();
    }
    return Object.fromEntries(Object.entries(value as object).map(([k, v]) => [k, jsonSafe(v)]));
}

function isBigLike(value: unknown): value is { toFixed(): string; toString(): string } {
    const v = value as { c?: unknown; e?: unknown; s?: unknown };
    return Array.isArray(v.c) && typeof v.e === "number" && typeof v.s === "number";
}
