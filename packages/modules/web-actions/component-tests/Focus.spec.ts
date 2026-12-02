import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { FocusNext } from "../src/javascriptsource/webactions/actions/FocusNext.js";
import { FocusPrevious } from "../src/javascriptsource/webactions/actions/FocusPrevious.js";
import { SetFocus } from "../src/javascriptsource/webactions/actions/SetFocus.js";
import { focusedName, mount } from "./page";

const TAB_ORDER_PAGE = `
    <button>Third</button>
    <button tabindex="2">Second</button>
    <button disabled>Disabled</button>
    <div style="display: none"><button>In a hidden region</button></div>
    <button hidden>Hidden</button>
    <button style="visibility: hidden">Invisible</button>
    <button tabindex="-1">Not in the tab order</button>
    <span>Text</span>
    <button tabindex="1">First</button>
    <input aria-label="Fourth" />
    <a href="#fifth">Fifth</a>
`;
const TAB_ORDER = ["First", "Second", "Third", "Fourth", "Fifth"];

function focus(name: string): void {
    page.getByRole("button", { name }).element().focus();
}

async function repeat(action: () => Promise<void>, times: number): Promise<Array<string | null>> {
    const focused = [];
    for (let i = 0; i < times; i++) {
        await action();
        focused.push(focusedName());
    }
    return focused;
}

describe("FocusNext and FocusPrevious", () => {
    test("FocusNext moves through the page in the order of the Tab key, starting at the first element", async () => {
        mount(TAB_ORDER_PAGE);
        focus("First");
        const tabbed = [focusedName(), ...(await repeat(() => userEvent.tab(), TAB_ORDER.length - 1))];
        expect(tabbed).toEqual(TAB_ORDER);
        (document.activeElement as HTMLElement).blur();

        expect(await repeat(FocusNext, TAB_ORDER.length)).toEqual(TAB_ORDER);
    });

    test("FocusPrevious moves through the page in reverse, starting at the last element", async () => {
        mount(TAB_ORDER_PAGE);

        expect(await repeat(FocusPrevious, TAB_ORDER.length)).toEqual([...TAB_ORDER].reverse());
    });

    test("wraps around at the ends of the page", async () => {
        mount(TAB_ORDER_PAGE);
        page.getByRole("link", { name: "Fifth" }).element().focus();

        await FocusNext();
        expect(focusedName()).toBe("First");

        await FocusPrevious();
        expect(focusedName()).toBe("Fifth");
    });

    test("stays inside an open modal dialog", async () => {
        // data-focus-capturing="modal" is how the Mendix client marks a modal popup for the focus helper.
        mount(`
            <button>Open dialog</button>
            <div role="dialog" aria-modal="true" aria-label="Edit task" data-focus-capturing="modal">
                <input aria-label="Title" />
                <button>Cancel</button>
                <button>Save</button>
            </div>
            <button>Page action</button>
        `);

        await FocusNext();
        expect(focusedName()).toBe("Title");

        focus("Save");
        await FocusNext();
        expect(focusedName()).toBe("Title");

        await FocusPrevious();
        expect(focusedName()).toBe("Save");
    });

    // Bug: the helper doesn't know `inert` makes buttons unfocusable; it picks one, focus() fails and focus stays put.
    test.fails("skips the buttons of an inert region", async () => {
        mount(`
            <button>Before</button>
            <div inert><button>Inert</button></div>
            <button>After</button>
        `);
        focus("Before");

        await FocusNext();

        expect(focusedName()).toBe("After");
    });

    // Bug: the helper only checks a button's own `disabled`, not its fieldset's; focus() fails and focus stays put.
    test.fails("skips the buttons of a disabled fieldset", async () => {
        mount(`
            <button>Before</button>
            <fieldset disabled><button>In disabled fieldset</button></fieldset>
            <button>After</button>
        `);
        focus("Before");

        await FocusNext();

        expect(focusedName()).toBe("After");
    });
});

describe("SetFocus", () => {
    test("focuses the text box of a widget addressed by its name, scrolled into view with its text selected", async () => {
        mount(`
            <div style="height: 2000px"></div>
            <div class="form-group mx-name-textBox1">
                <label class="control-label" for="city">City</label>
                <div><input id="city" class="form-control" type="text" value="Rotterdam" /></div>
            </div>
        `);
        const input = page.getByLabelText("City");
        await expect.element(input).not.toBeInViewport();

        await SetFocus(".mx-name-textBox1");

        await expect.element(input).toHaveFocus();
        await expect.element(input).toBeInViewport();
        await userEvent.keyboard("Delft");
        await expect.element(input).toHaveValue("Delft");
    });

    test("focuses the element itself when it can take focus", async () => {
        mount(`
            <div class="mx-name-container1">
                <button class="btn mx-name-actionButton1">Save</button>
                <button class="btn mx-name-actionButton2">Cancel</button>
            </div>
        `);

        await SetFocus(".mx-name-actionButton2");

        await expect.element(page.getByRole("button", { name: "Cancel" })).toHaveFocus();
    });

    test("leaves the focus where it is when nothing matches the selector", async () => {
        mount(`<button class="btn mx-name-actionButton1">Save</button>`);
        focus("Save");

        await SetFocus(".mx-name-missing");

        await expect.element(page.getByRole("button", { name: "Save" })).toHaveFocus();
    });
});
