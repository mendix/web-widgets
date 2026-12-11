// mendix/filters/builders for Cosmos: each builder returns the expression tree it describes, as the Mendix
// client does, so a fixture's in-memory data source can apply the filter a widget sets.
const fn =
    name =>
    (...args) => ({ type: "function", name, args });

export const attribute = id => ({ type: "attribute", attributeId: id });
export const association = id => ({ type: "association", associationId: id });
export const literal = value => ({ type: "literal", value });
export const empty = () => ({ type: "literal", value: undefined });

export const and = fn("and");
export const or = fn("or");
export const not = fn("not");
export const equals = fn("=");
export const notEqual = fn("!=");
export const greaterThan = fn(">");
export const greaterThanOrEqual = fn(">=");
export const lessThan = fn("<");
export const lessThanOrEqual = fn("<=");
export const contains = fn("contains");
export const startsWith = fn("starts-with");
export const endsWith = fn("ends-with");
export const dayEquals = fn("day:=");
export const dayNotEqual = fn("day:!=");
export const dayGreaterThan = fn("day:>");
export const dayGreaterThanOrEqual = fn("day:>=");
export const dayLessThan = fn("day:<");
export const dayLessThanOrEqual = fn("day:<=");
