import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible, axeViolations } from "@mendix/component-tests/a11y";
import { actionValue, dynamic } from "@mendix/widget-plugin-test-utils";
import Badge from "../src/Badge";
import type { BadgeContainerProps } from "../typings/BadgeProps";

function badgeProps(patch: Partial<BadgeContainerProps> = {}): BadgeContainerProps {
    return {
        name: "badge1",
        class: "",
        type: "badge",
        value: dynamic.available("New"),
        ...patch
    };
}

async function renderBadge(props: BadgeContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div>
            <Badge {...props} />
        </div>
    );
    await expect.element(screen.getByText("New")).toBeVisible();
    return screen;
}

describe("Badge", () => {
    test.each([
        ["badge", false],
        ["label", false],
        ["badge", true],
        ["label", true]
    ] as const)("a %s (clickable: %s) has no accessibility violations", async (type, clickable) => {
        const screen = await renderBadge(badgeProps({ type, onClick: clickable ? actionValue() : undefined }));

        await expectAccessible(screen.container);
    });

    // The "Style" design property in Atlas; no class is the widget's own default color.
    test.each(["", "label-primary", "label-secondary", "label-success", "label-warning", "label-danger"])(
        "the text has enough contrast in style %o",
        async className => {
            const screen = await renderBadge(badgeProps({ class: className }));

            const violations = await axeViolations(screen.container);
            expect(violations.filter(v => v.id === "color-contrast")).toEqual([]);
        }
    );

    test("with an on click action, Tab reaches the badge as a button and Enter and Space run the action", async () => {
        const onClick = actionValue();
        const screen = await renderBadge(badgeProps({ onClick }));
        const badge = screen.getByRole("button", { name: "New" });

        await userEvent.tab();
        await expect.element(badge).toHaveFocus();

        await userEvent.keyboard("{Enter}");
        expect(onClick.execute).toHaveBeenCalledTimes(1);
        await userEvent.keyboard(" ");
        expect(onClick.execute).toHaveBeenCalledTimes(2);
    });

    test("without an on click action, the badge is not a button and Tab skips it", async () => {
        const screen = await render(
            <div>
                <Badge {...badgeProps()} />
                <button>After</button>
            </div>
        );

        expect(screen.getByRole("button").elements()).toHaveLength(1);
        await userEvent.tab();
        await expect.element(screen.getByRole("button", { name: "After" })).toHaveFocus();
    });
});
