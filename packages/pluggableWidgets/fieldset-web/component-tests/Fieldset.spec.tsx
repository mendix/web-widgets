import { describe, expect, test } from "vitest";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import Fieldset from "../src/Fieldset";
import type { FieldsetContainerProps } from "../typings/FieldsetProps";

const WIDTH = 400;

function fieldsetProps(legend?: string): FieldsetContainerProps {
    return {
        name: "fieldset1",
        class: "mx-fieldset",
        legend: legend === undefined ? undefined : dynamic.available(legend),
        content: (
            <div className="form-group">
                <label htmlFor="street" className="control-label">
                    Street
                </label>
                <input id="street" type="text" className="form-control" />
            </div>
        )
    };
}

async function renderFieldset(legend?: string): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: WIDTH }}>
            <Fieldset {...fieldsetProps(legend)} />
        </div>
    );
    await expect.element(screen.getByRole("textbox", { name: "Street" })).toBeVisible();
    return screen;
}

describe("Fieldset", () => {
    test.each([
        ["with a legend", "Address"],
        ["without a legend", undefined]
    ])("is accessible %s", async (_, legend) => {
        const screen = await renderFieldset(legend);
        await expectAccessible(screen.container);
    });

    test("the legend names the group and sits above its content", async () => {
        const screen = await renderFieldset("Address");

        const group = screen.getByRole("group", { name: "Address" });
        await expect.element(group).toBeVisible();
        await expect.element(group.getByRole("textbox", { name: "Street" })).toBeVisible();

        const box = group.element().getBoundingClientRect();
        const legend = screen.getByText("Address").element().getBoundingClientRect();
        const label = screen.getByText("Street").element().getBoundingClientRect();
        const input = screen.getByRole("textbox").element().getBoundingClientRect();
        expect(legend.bottom).toBeLessThanOrEqual(Math.min(label.top, input.top));
        for (const rect of [legend, label, input]) {
            expect(rect.left).toBeGreaterThanOrEqual(box.left);
            expect(rect.right).toBeLessThanOrEqual(box.right);
            expect(rect.bottom).toBeLessThanOrEqual(box.bottom);
        }
    });

    test("without a legend the group has no name and no empty legend", async () => {
        const screen = await renderFieldset();

        const group = screen.getByRole("group");
        await expect.element(group).toBeVisible();
        await expect.element(group).toHaveAccessibleName("");
        expect(group.element().querySelector("legend")).toBeNull();
    });
});
