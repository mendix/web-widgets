import { computed, IComputedValue } from "mobx";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";

/**
 * A gate whose props are read one value at a time: each prop is its own computed, so a reader
 * re-runs only when a value it reads arrives as a new object. The Mendix client never changes a
 * value object it has passed; a change, committed or not, arrives as a new object (Mendix 11.15,
 * modern client).
 *
 * List accessors are the exception: a `ListAttributeValue`, `ListExpressionValue` or
 * `ListWidgetValue` keeps its identity while `get(item)` returns new data, so the props named in
 * `perPush` are read from the props object itself and their readers re-run on every push.
 */
export function valueGate<P extends object>(
    gate: DerivedPropsGate<P>,
    perPush: ReadonlyArray<keyof P>
): DerivedPropsGate<P> {
    const values = new Map<PropertyKey, IComputedValue<unknown>>();
    const fromPush = new Set<PropertyKey>(perPush);
    const read = (key: PropertyKey): unknown => {
        if (fromPush.has(key)) {
            return Reflect.get(gate.props, key);
        }
        let value = values.get(key);
        if (!value) {
            value = computed(() => Reflect.get(gate.props, key));
            values.set(key, value);
        }
        return value.get();
    };
    const props = new Proxy({} as P, {
        get: (_, key) => read(key),
        has: (_, key) => key in gate.props,
        ownKeys: () => Reflect.ownKeys(gate.props),
        getOwnPropertyDescriptor: (_, key) =>
            key in gate.props ? { enumerable: true, configurable: true, value: read(key) } : undefined
    });
    return { props };
}
