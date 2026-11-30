import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { actionValue, dynamic } from "@mendix/widget-plugin-test-utils";
import { BadgeButton } from "../src/BadgeButton";
import type { BadgeButtonContainerProps } from "../typings/BadgeButtonProps";

function badgeButtonProps(patch: Partial<BadgeButtonContainerProps> = {}): BadgeButtonContainerProps {
    return {
        name: "badgeButton1",
        class: "",
        label: dynamic.available("Inbox"),
        value: dynamic.available("12"),
        onClickEvent: actionValue(),
        ...patch
    };
}

async function renderBadgeButton(props: BadgeButtonContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div>
            <BadgeButton {...props} />
        </div>
    );
    await expect.element(screen.getByRole("button", { name: "Inbox 12" })).toBeVisible();
    return screen;
}

describe("BadgeButton", () => {
    // The "Style" design property in Atlas; no class falls back to btn-primary. axe checks the contrast of both the
    // label on the button and the count on the badge; it skips one-character text, so the count has two digits.
    test.each(["", "btn-primary", "btn-secondary"])("has no accessibility violations in style %o", async className => {
        const screen = await renderBadgeButton(badgeButtonProps({ class: className }));

        await expectAccessible(screen.container);
    });

    // color-contrast: white label on the button and the brand-colored count on the white badge are below 4.5:1
    // with the Atlas 3 colors (success 2.72, warning 2.1, danger 4.12).
    test.fails.each(["btn-success", "btn-warning", "btn-danger"])(
        "has no accessibility violations in style %o",
        async className => {
            const screen = await renderBadgeButton(badgeButtonProps({ class: className }));

            await expectAccessible(screen.container);
        }
    );

    test("Tab reaches the button and Enter and Space run the action", async () => {
        const onClickEvent = actionValue();
        const screen = await renderBadgeButton(badgeButtonProps({ onClickEvent }));

        await userEvent.tab();
        await expect.element(screen.getByRole("button", { name: "Inbox 12" })).toHaveFocus();

        await userEvent.keyboard("{Enter}");
        expect(onClickEvent.execute).toHaveBeenCalledTimes(1);
        await userEvent.keyboard(" ");
        expect(onClickEvent.execute).toHaveBeenCalledTimes(2);
    });
});
