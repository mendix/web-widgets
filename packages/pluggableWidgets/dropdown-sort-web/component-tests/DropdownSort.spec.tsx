import { CSSProperties, ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { getGlobalSortContext, SortAPI } from "@mendix/widget-plugin-sorting/react/context";
import { SortStoreHost } from "@mendix/widget-plugin-sorting/stores/SortStoreHost";
import type { SortInstruction } from "@mendix/widget-plugin-sorting/types/store";
import { attrId, dynamic, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import { DropdownSort } from "../src/DropdownSort";
import { dropdownSortTextDefaults } from "../src/system-texts.defaults";
import type { AttributesType, DropdownSortContainerProps } from "../typings/DropdownSortProps";

const VIEWPORT = { width: 1280, height: 800 };

function attribute(id: string, caption: string): AttributesType {
    return {
        attribute: new ListAttributeValueBuilder().withId(attrId(id)).withType("String").withSortable(true).build(),
        caption: dynamic.available(caption)
    };
}

function sortProps(): DropdownSortContainerProps {
    return {
        name: "dropdownSort1",
        class: "",
        attributes: [attribute("name", "Name"), attribute("city", "City"), attribute("age", "Age")],
        texts: mockTexts(dropdownSortTextDefaults, {
            placeholder: "Sort by",
            emptyOptionCaption: "Sort by",
            screenReaderButtonCaption: "Sort direction",
            screenReaderInputCaption: "Sort attribute"
        })
    };
}

// The sort host stands in for the gallery that owns the sort order; the widget only finds it through the context.
async function renderSort(
    initSort: SortInstruction[],
    position: CSSProperties
): Promise<{ screen: RenderResult; host: SortStoreHost }> {
    const host = new SortStoreHost({ initSort });
    const api: SortAPI = { version: 1, host };
    const SortContext = getGlobalSortContext();
    const Layout = (): ReactElement => (
        <div style={{ position: "absolute", width: 300, ...position }}>
            <SortContext.Provider value={api}>
                <DropdownSort {...sortProps()} />
            </SortContext.Provider>
        </div>
    );
    await page.viewport(VIEWPORT.width, VIEWPORT.height);
    return { screen: await render(<Layout />), host };
}

const rect = (element: Element): DOMRect => element.getBoundingClientRect();

function input(screen: RenderResult): ReturnType<RenderResult["getByRole"]> {
    return screen.getByRole("textbox", { name: "Sort attribute" });
}

function list(): HTMLElement {
    return page.getByRole("menu").element() as HTMLElement;
}

// The list follows the trigger on every animation frame; wait until it stops moving.
async function shownList(): Promise<HTMLElement> {
    await expect.element(page.getByRole("menu")).toBeVisible();
    let last = "";
    await expect
        .poll(() => {
            const now = JSON.stringify(rect(list()));
            const stable = now === last;
            last = now;
            return stable;
        })
        .toBe(true);
    return list();
}

describe("Dropdown sort", () => {
    test("opens the list right under the attribute input, as wide as it, with focus on the sorted attribute", async () => {
        const { screen } = await renderSort([[attrId("city"), "asc"]], { top: 100, left: 400 });

        await input(screen).click();

        const menu = await shownList();
        const field = rect(input(screen).element());
        expect(rect(menu).top).toBeCloseTo(field.bottom, 0);
        expect(rect(menu).left).toBeCloseTo(field.left, 0);
        // The list takes the input's offsetWidth, which is rounded to a whole number.
        expect(Math.abs(rect(menu).width - field.width)).toBeLessThan(2);
        await expect.element(page.getByRole("menuitem", { name: "City" })).toHaveFocus();
        await expect.element(input(screen)).toHaveAttribute("aria-expanded", "true");
    });

    test("choosing an attribute sorts by it in the current direction and closes the list", async () => {
        const { screen, host } = await renderSort([[attrId("city"), "desc"]], { top: 100, left: 400 });
        await input(screen).click();
        await shownList();

        await page.getByRole("menuitem", { name: "Name" }).click();

        expect(host.sortOrder).toEqual([[attrId("name"), "desc"]]);
        await expect.element(input(screen)).toHaveValue("Name");
        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();

        await input(screen).click();
        await page.getByRole("menuitem", { name: "Sort by" }).click();

        expect(host.sortOrder).toEqual([]);
        await expect.element(input(screen)).toHaveValue("");
    });

    test("the direction button switches between descending and ascending", async () => {
        const { screen, host } = await renderSort([[attrId("city"), "asc"]], { top: 100, left: 400 });
        const button = screen.getByRole("button", { name: "Sort direction" });

        await button.click();
        expect(host.sortOrder).toEqual([[attrId("city"), "desc"]]);
        await expect.element(button).toHaveClass("icon-desc");

        await button.click();
        expect(host.sortOrder).toEqual([[attrId("city"), "asc"]]);
        await expect.element(button).toHaveClass("icon-asc");
    });

    test("works from the keyboard: Enter opens, Tab moves to the next attribute and Enter picks it", async () => {
        const { screen, host } = await renderSort([[attrId("name"), "asc"]], { top: 100, left: 400 });

        await userEvent.tab();
        await expect.element(input(screen)).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await shownList();
        await expect.element(page.getByRole("menuitem", { name: "Name" })).toHaveFocus();
        await userEvent.tab();
        await expect.element(page.getByRole("menuitem", { name: "City" })).toHaveFocus();
        await userEvent.keyboard("{Enter}");

        expect(host.sortOrder).toEqual([[attrId("city"), "asc"]]);
        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
        await expect.element(input(screen)).toHaveValue("City");
    });

    test("Escape closes the list without sorting and returns focus to the input", async () => {
        const { screen, host } = await renderSort([[attrId("name"), "asc"]], { top: 100, left: 400 });
        await input(screen).click();
        await shownList();
        await userEvent.tab();
        await expect.element(page.getByRole("menuitem", { name: "City" })).toHaveFocus();

        await userEvent.keyboard("{Escape}");

        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
        await expect.element(input(screen)).toHaveFocus();
        expect(host.sortOrder).toEqual([[attrId("name"), "asc"]]);
    });

    // Known bug: picking an attribute with Enter unmounts the focused option and leaves focus on the page body.
    test.fails("returns focus to the input after picking an attribute with Enter", async () => {
        const { screen } = await renderSort([[attrId("name"), "asc"]], { top: 100, left: 400 });
        await input(screen).click();
        await shownList();
        await expect.element(page.getByRole("menuitem", { name: "Name" })).toHaveFocus();

        await userEvent.keyboard("{Enter}");

        await expect.element(page.getByRole("menu")).not.toBeInTheDocument();
        expect(document.activeElement).toBe(input(screen).element());
    });

    test("keeps the open list under the input while the page scrolls", async () => {
        const { screen } = await renderSort([[attrId("city"), "asc"]], { top: 300, left: 400 });
        const spacer = document.createElement("div");
        spacer.style.height = "3000px";
        document.body.append(spacer);
        try {
            await input(screen).click();
            await shownList();

            window.scrollBy(0, 120);

            await expect.poll(() => rect(input(screen).element()).bottom).toBeCloseTo(300 + 38 - 120, 0);
            await expect.poll(() => rect(list()).top).toBeCloseTo(rect(input(screen).element()).bottom, 0);
        } finally {
            window.scrollTo(0, 0);
            spacer.remove();
        }
    });

    // Known bug: the list always opens below the trigger, so near the bottom of the viewport it falls off the screen.
    test.fails("keeps the list inside the viewport when the trigger is near its bottom", async () => {
        const { screen } = await renderSort([[attrId("city"), "asc"]], { bottom: 10, left: 400 });

        await input(screen).click();

        const menu = await shownList();
        expect(rect(menu).bottom).toBeLessThanOrEqual(VIEWPORT.height);
    });
});
