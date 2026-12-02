import { ReactElement, ReactNode } from "react";
import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { axeViolations, expectAccessible } from "@mendix/component-tests/a11y";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import AccessibilityHelper from "../src/AccessibilityHelper";
import type { AccessibilityHelperContainerProps, AttributesListType } from "../typings/AccessibilityHelperProps";

function text(attribute: string, value: string, condition = true): AttributesListType {
    return {
        attribute,
        valueSourceType: "text",
        valueText: dynamic.available(value),
        attributeCondition: dynamic.available(condition)
    };
}

function expression(attribute: string, value: string, condition = true): AttributesListType {
    return {
        attribute,
        valueSourceType: "expression",
        valueExpression: dynamic.available(value),
        attributeCondition: dynamic.available(condition)
    };
}

function helperProps(
    targetSelector: string,
    attributesList: AttributesListType[],
    content: ReactNode
): AccessibilityHelperContainerProps {
    return { name: "accessibilityHelper1", class: "", targetSelector, attributesList, content };
}

// Icon buttons as a Mendix page renders them: no text, so no accessible name.
function IconButton(props: { label?: string }): ReactElement {
    return (
        <button type="button" className="btn btn-default icon-btn" aria-label={props.label}>
            <span className="glyphicon glyphicon-remove" aria-hidden="true" />
        </button>
    );
}

const iconButtons = (
    <div>
        <IconButton />
        <IconButton />
    </div>
);

async function renderHelper(props: AccessibilityHelperContainerProps): Promise<RenderResult> {
    return render(<AccessibilityHelper {...props} />);
}

describe("AccessibilityHelper", () => {
    test.each([
        ["names icon buttons", "button-name", helperProps(".icon-btn", [text("aria-label", "Close")], iconButtons)],
        [
            "gives an image its alt text",
            "image-alt",
            helperProps(
                "img",
                [expression("alt", "Company logo")],
                <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width={40} height={40} />
            )
        ]
    ])("makes its content accessible when it %s", async (_, rule, props) => {
        const bare = await render(<div>{props.content}</div>);
        expect((await axeViolations(bare.container)).map(v => v.id)).toEqual([rule]);
        await bare.unmount();

        const screen = await renderHelper(props);
        await expectAccessible(screen.container);
    });

    test("sets the attributes on every element that matches the selector inside its content, and nowhere else", async () => {
        const screen = await render(
            <div>
                <AccessibilityHelper
                    {...helperProps(
                        ".icon-btn",
                        [text("aria-label", "Close"), expression("aria-describedby", "hint")],
                        <div>
                            <IconButton />
                            <IconButton />
                            <button type="button">Save</button>
                            <p id="hint">Closes the dialog</p>
                        </div>
                    )}
                />
                <IconButton label="Outside" />
            </div>
        );

        const close = screen.getByRole("button", { name: "Close", exact: true });
        await expect.poll(() => close.elements()).toHaveLength(2);
        for (const button of close.elements()) {
            await expect.element(page.elementLocator(button)).toHaveAccessibleDescription("Closes the dialog");
        }
        await expect.element(screen.getByRole("button", { name: "Save" })).not.toHaveAttribute("aria-label");
        await expect.element(screen.getByRole("button", { name: "Outside" })).toBeVisible();
    });

    test("keeps the attributes when the target re-renders with its own value or appears later", async () => {
        const attributesList = [text("aria-label", "Close")];
        // The same attributes list, as when only the content changes (conditional visibility, a re-rendered widget).
        const helper = (label: string, showSecond: boolean): ReactElement => (
            <AccessibilityHelper
                {...helperProps(
                    ".icon-btn",
                    attributesList,
                    <div>
                        <p>Action: {label}</p>
                        <IconButton label={label} />
                        {showSecond && <IconButton />}
                    </div>
                )}
            />
        );
        const screen = await render(helper("Remove", false));
        const close = screen.getByRole("button", { name: "Close" });
        await expect.poll(() => close.elements()).toHaveLength(1);

        await screen.rerender(helper("Delete", false));
        await expect.element(screen.getByText("Action: Delete")).toBeVisible();
        await expect.poll(() => close.elements()).toHaveLength(1);
        expect(screen.getByRole("button", { name: "Delete" }).elements()).toHaveLength(0);

        await screen.rerender(helper("Delete", true));
        await expect.poll(() => close.elements()).toHaveLength(2);

        await screen.rerender(helper("Archive", true));
        await expect.element(screen.getByText("Action: Archive")).toBeVisible();
        await expect.poll(() => close.elements()).toHaveLength(2);
        expect(screen.getByRole("button", { name: "Archive" }).elements()).toHaveLength(0);
        await expectAccessible(screen.container);
    });

    test("removes the attribute when its condition turns false and sets it again when it turns true", async () => {
        const content = <input className="form-control" />;
        const props = (labelled: boolean, invalid: boolean): AccessibilityHelperContainerProps =>
            helperProps(
                "input",
                [text("aria-label", "Email", labelled), text("aria-invalid", "true", invalid)],
                content
            );
        const screen = await renderHelper(props(true, false));
        const input = screen.getByRole("textbox");
        await expect.element(input).toHaveAccessibleName("Email");
        await expect.element(input).not.toBeInvalid();

        await screen.rerender(<AccessibilityHelper {...props(false, true)} />);
        await expect.element(input).not.toHaveAttribute("aria-label");
        await expect.element(input).toBeInvalid();

        await screen.rerender(<AccessibilityHelper {...props(true, false)} />);
        await expect.element(input).toHaveAccessibleName("Email");
        await expect.element(input).not.toBeInvalid();
    });
});
