import { vi } from "vitest";

// Every export of mendix/filters/builders (the mendix typings), as mocks. Jest's CommonJS mock can list only
// some, but an ES module import of a missing name fails.
export const and = vi.fn();
export const association = vi.fn();
export const attribute = vi.fn();
export const contains = vi.fn();
export const dayEquals = vi.fn();
export const dayGreaterThan = vi.fn();
export const dayGreaterThanOrEqual = vi.fn();
export const dayLessThan = vi.fn();
export const dayLessThanOrEqual = vi.fn();
export const dayNotEqual = vi.fn();
export const empty = vi.fn();
export const endsWith = vi.fn();
export const equals = vi.fn();
export const greaterThan = vi.fn();
export const greaterThanOrEqual = vi.fn();
export const lessThan = vi.fn();
export const lessThanOrEqual = vi.fn();
export const literal = vi.fn();
export const not = vi.fn();
export const notEqual = vi.fn();
export const or = vi.fn();
export const startsWith = vi.fn();
