import { ReactElement, useEffect, useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { Switch } from "../src/Switch";
import type { SwitchContainerProps } from "../typings/SwitchProps";

type Attribute = EditableValueBuilder<boolean>;

const ID = "switch1";

function switchProps(attribute: Attribute): SwitchContainerProps {
    return { name: ID, id: ID, booleanAttribute: attribute.build() };
}

// After setValue the runtime renders the widget again with a new attribute object that holds the new value.
function LiveSwitch({ attribute }: { attribute: Attribute }): ReactElement {
    const [props, setProps] = useState(() => switchProps(attribute));
    useEffect(() => {
        const setValue = vi.mocked(attribute.build().setValue);
        const store = setValue.getMockImplementation()!;
        setValue.mockImplementation(value => {
            store(value);
            setProps(switchProps(attribute));
        });
    }, [attribute]);
    return <Switch {...props} />;
}

// A Mendix page labels the widget with `<label id="{id}-label" for="{id}">`, which the switch refers to.
async function renderSwitch(attribute: Attribute): Promise<RenderResult> {
    const screen = await render(
        <div>
            <label id={`${ID}-label`} htmlFor={ID}>
                Notifications
            </label>
            <LiveSwitch attribute={attribute} />
            <button>After</button>
        </div>
    );
    await expect.element(screen.getByRole("switch")).toBeVisible();
    return screen;
}

describe("Switch", () => {
    test.each([
        ["off", new EditableValueBuilder<boolean>().withValue(false)],
        ["on", new EditableValueBuilder<boolean>().withValue(true)],
        ["read-only", new EditableValueBuilder<boolean>().withValue(true).isReadOnly()],
        ["with a validation message", new EditableValueBuilder<boolean>().withValue(false).withValidation("Required")]
    ])("has no accessibility violations when %s", async (_, attribute) => {
        const screen = await renderSwitch(attribute);

        await expectAccessible(screen.container);
    });

    test("a click and Space toggle the switch and its checked state", async () => {
        const attribute = new EditableValueBuilder<boolean>().withValue(false);
        const { setValue } = attribute.build();
        const screen = await renderSwitch(attribute);
        const toggle = screen.getByRole("switch", { name: "Notifications" });
        await expect.element(toggle).not.toBeChecked();

        await toggle.click();
        expect(setValue).toHaveBeenLastCalledWith(true);
        await expect.element(toggle).toBeChecked();

        await expect.element(toggle).toHaveFocus();
        await userEvent.keyboard(" ");
        expect(setValue).toHaveBeenLastCalledWith(false);
        await expect.element(toggle).not.toBeChecked();
    });

    test("Tab reaches the switch and shows a focus outline", async () => {
        const screen = await renderSwitch(new EditableValueBuilder<boolean>().withValue(false));
        const toggle = screen.getByRole("switch", { name: "Notifications" });
        expect(getComputedStyle(toggle.element()).outlineStyle).toBe("none");

        await userEvent.tab();
        await expect.element(toggle).toHaveFocus();
        const { outlineStyle, outlineWidth } = getComputedStyle(toggle.element());
        expect(outlineStyle).not.toBe("none");
        expect(parseFloat(outlineWidth)).toBeGreaterThan(0);
    });

    // WCAG 2.1.2 No Keyboard Trap: the key handler calls preventDefault for every key, so Tab can't leave the switch.
    test.fails("Tab moves on from the switch to the next element", async () => {
        const screen = await renderSwitch(new EditableValueBuilder<boolean>().withValue(false));

        await userEvent.tab();
        await expect.element(screen.getByRole("switch")).toHaveFocus();
        await userEvent.tab();
        await expect.element(screen.getByRole("button", { name: "After" })).toHaveFocus();
    });

    test("a read-only switch doesn't change on click or Space", async () => {
        const attribute = new EditableValueBuilder<boolean>().withValue(true).isReadOnly();
        const { setValue } = attribute.build();
        const screen = await renderSwitch(attribute);
        const toggle = screen.getByRole("switch", { name: "Notifications" });

        await expect.element(toggle).toHaveAttribute("aria-disabled", "true");
        await userEvent.tab();
        await expect.element(toggle).toHaveFocus();
        await userEvent.keyboard(" ");
        // Playwright doesn't click an element that is aria-disabled unless forced.
        await toggle.click({ force: true });

        await expect.element(toggle).toBeChecked();
        expect(setValue).not.toHaveBeenCalled();
    });
});
