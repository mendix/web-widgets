import { action, makeObservable, observable } from "mobx";

export interface ViewedValue {
    value: unknown;
    /** Number of values recorded for this atom; above 1 means it changed at least once. */
    revision: number;
}

export interface ViewedChange {
    seq: number;
    atom: string;
    from: unknown;
    to: unknown;
    time: number;
}

const MAX_CHANGES = 10;

/**
 * What the values panel shows: the recorder's latest value per atom and its newest changes.
 * Filled from the recorder's own reactions, so the panel never reads the models' atoms itself
 * and cannot keep a computed alive or change when one is evaluated.
 */
export class ValuesView {
    readonly values = observable.map<string, ViewedValue>({}, { deep: false });
    changes: ViewedChange[] = [];

    constructor() {
        makeObservable(this, { changes: observable.ref, record: action });
    }

    record(seq: number, atom: string, value: unknown): void {
        const previous = this.values.get(atom);
        if (previous && JSON.stringify(previous.value) === JSON.stringify(value)) {
            return;
        }
        this.values.set(atom, { value, revision: (previous?.revision ?? 0) + 1 });
        if (previous) {
            const change = { seq, atom, from: previous.value, to: value, time: Date.now() };
            this.changes = [change, ...this.changes].slice(0, MAX_CHANGES);
        }
    }
}
