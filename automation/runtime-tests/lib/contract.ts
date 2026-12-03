/** One recorded change of an atom's value. `value` is JSON-safe. */
export interface LogEntry {
    seq: number;
    t: number;
    atom: string;
    value: unknown;
}

/**
 * What a harness widget publishes as `window.__harness[name]` (plan section 3.2). Shared by every harness
 * widget and by this runner; change it only together with them.
 */
export interface HarnessContract {
    ready: boolean;
    /** Names of the atoms it records. */
    atoms: string[];
    /** Names of the store actions `call` accepts. */
    actions: string[];
    /** A new entry each time an atom's value changes. */
    log: LogEntry[];
    /** Number of props updates received from Mendix. */
    props: number;
    snapshot(): Record<string, unknown>;
    call(action: string, ...args: unknown[]): unknown;
    /** Clears the log and keeps state. */
    reset(): void;
}

declare global {
    interface Window {
        __harness?: Record<string, HarnessContract | undefined>;
    }
}
