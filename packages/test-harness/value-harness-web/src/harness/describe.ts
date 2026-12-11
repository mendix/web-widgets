import { FilterCondition, FilterExpression, LiteralExpression } from "mendix/filters";

/** Maps runtime ids (attribute, association, object guid) to stable names, because runtime ids change on every page load. */
export type NameOf = (id: string) => string | undefined;

/**
 * Readable form of a filter condition, for example `and(contains(name, "Item 1"), =(category, ref("Books")))`.
 * Built from the typed structure in the `mendix/filters` typings.
 */
export function describeCondition(cond: FilterCondition | undefined, nameOf: NameOf): string | null {
    if (cond === undefined || cond === null) {
        return null;
    }
    return describeExpression(cond, nameOf);
}

function describeExpression(exp: FilterExpression, nameOf: NameOf): string {
    switch (exp.type) {
        case "attribute":
            return nameOf(exp.attributeId) ?? `attr(${exp.attributeId})`;
        case "association":
            return nameOf(exp.associationId) ?? `assoc(${exp.associationId})`;
        case "literal":
            return describeLiteral(exp, nameOf);
        case "function": {
            const args =
                "args" in exp
                    ? exp.args
                    : "arg" in exp
                      ? [exp.arg]
                      : [(exp as { arg1: FilterExpression }).arg1, (exp as { arg2: FilterExpression }).arg2];
            return `${exp.name}(${args.map(a => describeExpression(a, nameOf)).join(", ")})`;
        }
        default:
            return JSON.stringify(exp);
    }
}

function describeLiteral(exp: LiteralExpression, nameOf: NameOf): string {
    switch (exp.valueType) {
        case "undefined":
            return "empty";
        case "string":
            return JSON.stringify(exp.value);
        case "boolean":
            return String(exp.value);
        case "DateTime":
            return exp.value instanceof Date ? exp.value.toISOString() : String(exp.value);
        case "Numeric":
            return String(exp.value);
        case "Reference":
            return `ref(${refName(exp.value, nameOf)})`;
        case "ReferenceSet":
            return `refset(${exp.value.map(guid => refName(guid, nameOf)).join(", ")})`;
        default:
            return JSON.stringify(exp);
    }
}

function refName(guid: string, nameOf: NameOf): string {
    const name = nameOf(guid);
    return name === undefined ? guid : JSON.stringify(name);
}
