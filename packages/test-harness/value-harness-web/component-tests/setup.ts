import { Big } from "big.js";
import { ObjectItem } from "mendix";
import * as builders from "mendix/filters/builders";
import { beforeEach, vi } from "vitest";

type Exp = Record<string, unknown>;

function literal(value: unknown): Exp {
    if (value === undefined) {
        return { type: "literal", value, valueType: "undefined" };
    }
    if (typeof value === "string") {
        return { type: "literal", value, valueType: "string" };
    }
    if (typeof value === "boolean") {
        return { type: "literal", value, valueType: "boolean" };
    }
    if (value instanceof Date) {
        return { type: "literal", value, valueType: "DateTime" };
    }
    if (value instanceof Big) {
        return { type: "literal", value, valueType: "Numeric" };
    }
    if (Array.isArray(value)) {
        return { type: "literal", value: value.map((o: ObjectItem) => o.id), valueType: "ReferenceSet" };
    }
    return { type: "literal", value: (value as ObjectItem).id, valueType: "Reference" };
}

const binary =
    (name: string) =>
    (arg1: unknown, arg2: unknown): Exp => ({ type: "function", name, arg1, arg2 });

const multi =
    (name: string) =>
    (...args: unknown[]): Exp => ({ type: "function", name, args });

// The component-tests mock returns undefined from every builder; these return the shapes the `mendix/filters`
// typings describe, so the harness can describe the conditions it records.
const impl: Record<string, (...args: any[]) => unknown> = {
    attribute: (attributeId: string) => ({ type: "attribute", attributeId }),
    association: (associationId: string) => ({ type: "association", associationId }),
    literal,
    empty: () => literal(undefined),
    and: multi("and"),
    or: multi("or"),
    not: (arg: unknown) => ({ type: "function", name: "not", arg }),
    equals: binary("="),
    notEqual: binary("!="),
    greaterThan: binary(">"),
    greaterThanOrEqual: binary(">="),
    lessThan: binary("<"),
    lessThanOrEqual: binary("<="),
    contains: binary("contains"),
    startsWith: binary("starts-with"),
    endsWith: binary("ends-with"),
    dayEquals: binary("day:="),
    dayNotEqual: binary("day:!="),
    dayGreaterThan: binary("day:>"),
    dayGreaterThanOrEqual: binary("day:>="),
    dayLessThan: binary("day:<"),
    dayLessThanOrEqual: binary("day:<=")
};

beforeEach(() => {
    for (const [name, fn] of Object.entries(impl)) {
        vi.mocked((builders as unknown as Record<string, (...args: any[]) => any>)[name]).mockImplementation(fn);
    }
});
