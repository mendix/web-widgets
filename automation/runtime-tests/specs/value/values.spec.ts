import { describe, expect, test } from "vitest";
import { openValueHarness } from "./open.ts";

interface EditableState {
    status: string;
    value: unknown;
    displayValue: string;
    readOnly: boolean;
}

describe("value harness: raw EditableValue, DynamicValue and ActionValue", () => {
    test("setValue on a decimal: the next props carry the value and its display value", async () => {
        const { harness } = await openValueHarness();
        expect(await harness.latest("decimalAttr")).toMatchObject({ status: "available", value: "1.5" });
        const next = harness.next("decimalAttr", value => (value as EditableState).value === "2.25", 10_000);
        await harness.call("setValue", "decimal", "2.25");
        expect(await next).toMatchObject({ value: "2.25", displayValue: "2.25", readOnly: false });
    });

    test("an expression over the context object follows a change of its input", async () => {
        const { harness } = await openValueHarness();
        expect(await harness.latest("expression")).toMatchObject({ status: "available", value: "hello / 1.5" });
        const next = harness.next("expression", value => (value as { value: string }).value === "world / 1.5", 10_000);
        await harness.call("setValue", "string", "world");
        expect(await next).toMatchObject({ value: "world / 1.5" });
    });

    test("executing the action runs its microflow once", async () => {
        const { page, harness } = await openValueHarness();
        expect(await harness.latest("action")).toMatchObject({ canExecute: true, isExecuting: false });
        expect(await harness.call("executeAction")).toEqual({ executed: true });
        await expect
            .poll(() => page.locator(".mx-name-stateText").textContent(), { timeout: 10_000 })
            .toContain("action runs 1");
        await harness.waitForSettled(500);
        expect(await harness.latest("action")).toMatchObject({ canExecute: true, isExecuting: false });
    });
});
