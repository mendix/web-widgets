import type { ElementContext, Result, RuleObject } from "axe-core";

export interface AxeOptions {
    /** axe tags to run. Defaults to all WCAG 2.0–2.2 A and AA rules. */
    tags?: string[];
    /** Turn single rules on or off, for example `{ "color-contrast": { enabled: false } }`. */
    rules?: RuleObject;
}

/** Runs axe on the element (or selector, or `{ include, exclude }`) and returns its violations. */
export function axeViolations(context: ElementContext, options?: AxeOptions): Promise<Result[]>;

/** Runs axe and fails with a readable list of the violations, if there are any. */
export function expectAccessible(context: ElementContext, options?: AxeOptions): Promise<void>;
