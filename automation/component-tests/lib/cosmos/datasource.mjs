import { useCallback, useMemo, useRef, useState } from "react";

// A `ListValue` over rows in memory that does what the widget asks of it: it pages on setOffset/setLimit,
// filters on setFilter (with the expression trees from ./filter-builders.mjs) and sorts on setSortOrder.
export function useInMemoryDatasource(rows, { key, fields = {}, status = "available" }) {
    const [offset, setOffset] = useState(0);
    const [limit, setLimit] = useState(0);
    const [filter, setFilter] = useState(undefined);
    const [sortOrder, setSortOrder] = useState([]);
    // The same row keeps the same ObjectItem, as in a Mendix app; selection and keys depend on it.
    const objects = useRef(new Map());
    const itemOf = useCallback(
        row => {
            const id = `obj_${key(row)}`;
            if (!objects.current.has(id)) {
                objects.current.set(id, { id, row });
            }
            return objects.current.get(id);
        },
        [key]
    );

    const datasource = useMemo(() => {
        const matching = filter ? rows.filter(row => truthy(evaluate(filter, row, fields))) : rows;
        const sorted = sortOrder.length ? [...matching].sort(compareBy(sortOrder, fields)) : matching;
        const end = limit === undefined ? sorted.length : offset + limit;
        return {
            status,
            offset,
            limit,
            items: status === "available" ? sorted.slice(offset, end).map(itemOf) : undefined,
            totalCount: sorted.length,
            hasMoreItems: end < sorted.length,
            filter,
            sortOrder,
            setOffset: later(setOffset),
            setLimit: later(setLimit),
            setFilter: later(setFilter),
            setSortOrder: later(order => setSortOrder(order ?? [])),
            requestTotalCount: () => {},
            reload: () => {}
        };
    }, [rows, fields, status, offset, limit, filter, sortOrder, itemOf]);

    const rowOf = useCallback(item => item.row ?? objects.current.get(item.id)?.row, []);
    return { datasource, rowOf };
}

// The Mendix client applies a data source change after the widget's render, and widgets call these while
// rendering; a React state update there warns and can loop.
function later(set) {
    return value => queueMicrotask(() => set(value));
}

function truthy(value) {
    return value === true;
}

function plain(value) {
    if (value && typeof value.toNumber === "function") {
        return value.toNumber(); // Big, as the number filter sends
    }
    if (value instanceof Date) {
        return value.getTime();
    }
    return value;
}

function day(value) {
    const date = new Date(value);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function text(value) {
    return String(value ?? "").toLocaleLowerCase();
}

export function evaluate(expression, row, fields) {
    if (!expression) {
        return undefined;
    }
    switch (expression.type) {
        case "attribute":
            return fields[expression.attributeId]?.(row);
        case "association":
            return fields[expression.associationId]?.(row);
        case "literal":
            return expression.value;
        case "function":
            break;
        default:
            throw new Error(`Can't evaluate a filter expression of type ${expression.type}`);
    }
    const args = expression.args.map(arg => evaluate(arg, row, fields));
    const [a, b] = args.map(plain);
    switch (expression.name) {
        case "and":
            return args.every(truthy);
        case "or":
            return args.some(truthy);
        case "not":
            return !truthy(args[0]);
        case "=":
            return a === b || (a == null && b == null);
        case "!=":
            return !(a === b || (a == null && b == null));
        case ">":
            return a > b;
        case ">=":
            return a >= b;
        case "<":
            return a < b;
        case "<=":
            return a <= b;
        // Mendix compares text case-insensitively.
        case "contains":
            return text(a).includes(text(b));
        case "starts-with":
            return text(a).startsWith(text(b));
        case "ends-with":
            return text(a).endsWith(text(b));
        case "day:=":
            return day(a) === day(b);
        case "day:!=":
            return day(a) !== day(b);
        case "day:>":
            return day(a) > day(b);
        case "day:>=":
            return day(a) >= day(b);
        case "day:<":
            return day(a) < day(b);
        case "day:<=":
            return day(a) <= day(b);
        default:
            throw new Error(`Can't evaluate the filter function ${expression.name}`);
    }
}

function compareBy(sortOrder, fields) {
    return (left, right) => {
        for (const [id, direction] of sortOrder) {
            const a = plain(fields[id]?.(left));
            const b = plain(fields[id]?.(right));
            if (a !== b) {
                const result = a > b ? 1 : -1;
                return direction === "desc" ? -result : result;
            }
        }
        return 0;
    };
}
