import { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import {
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    obj,
    ReferenceSetValueBuilder,
    ReferenceValueBuilder
} from "@mendix/widget-plugin-test-utils";
import Combobox from "../src/Combobox";
import type { ComboboxContainerProps } from "../typings/ComboboxProps";

// Mirrors MAX_MENU_HEIGHT and the viewport padding in src/hooks/useFloatingMenu.ts.
const MAX_MENU_HEIGHT = 320;
const VIEWPORT_PADDING = 8;
const VIEWPORT_HEIGHT = 800;

function comboboxProps(optionCount: number): ComboboxContainerProps {
    const options = Array.from({ length: optionCount }, (_, i) => obj(String(i + 1)));
    const props = {
        name: "comboBox",
        id: "comboBox1",
        source: "context",
        optionsSourceType: "association",
        attributeAssociation: new ReferenceValueBuilder().build(),
        attributeEnumeration: new EditableValueBuilder<string>().build(),
        attributeBoolean: new EditableValueBuilder<boolean>().build(),
        optionsSourceAssociationDataSource: list(options),
        optionsSourceAssociationCaptionType: "expression",
        optionsSourceAssociationCaptionAttribute: new ListAttributeValueBuilder<string>().build(),
        optionsSourceAssociationCaptionExpression: listExpression(() => ""),
        optionsSourceAssociationCustomContentType: "no",
        optionsSourceAssociationCustomContent: undefined,
        emptyOptionText: dynamic.available("Select a country"),
        ariaRequired: dynamic.available(false),
        clearable: true,
        filterType: "contains",
        selectedItemsStyle: "text",
        readOnlyStyle: "bordered",
        lazyLoading: false,
        loadingType: "spinner",
        clearButtonAriaLabel: dynamic.available("Clear selection"),
        removeValueAriaLabel: dynamic.available("Remove value"),
        selectAllButtonCaption: dynamic.available("Select All"),
        selectAllButton: false,
        selectionMethod: "checkbox",
        a11ySelectedValue: dynamic.available("Selected value:"),
        a11yOptionsAvailable: dynamic.available("Options available:"),
        a11yInstructions: dynamic.available("Use the arrow keys to choose an option"),
        showFooter: false,
        databaseAttributeString: new EditableValueBuilder<string>().build(),
        optionsSourceDatabaseCaptionType: "attribute",
        optionsSourceDatabaseCustomContentType: "no",
        staticDataSourceCustomContentType: "no",
        staticAttribute: new EditableValueBuilder<string>().build(),
        optionsSourceStaticDataSource: [],
        selectedItemsSorting: "none",
        customEditability: "default",
        customEditabilityExpression: dynamic.available(false),
        filterInputDebounceInterval: 0
    } as unknown as ComboboxContainerProps;
    // obj("7") has the id "obj_7"; the caption shows "Country 7".
    props.optionsSourceAssociationCaptionExpression!.get = item => dynamic.available(`Country ${item.id.slice(4)}`);
    return props;
}

// `top` places the combobox that many px from the top of the viewport.
async function renderCombobox(props: ComboboxContainerProps, top: number): Promise<RenderResult> {
    const Layout = (): ReactElement => (
        <div style={{ position: "absolute", top, left: 40, width: 300 }}>
            <Combobox {...props} />
        </div>
    );
    await page.viewport(1280, VIEWPORT_HEIGHT);
    return render(<Layout />);
}

function menu(screen: RenderResult): HTMLElement {
    return screen.container.ownerDocument.querySelector(".widget-combobox-menu")!;
}

// Users click the field: the empty input is collapsed until focused and the placeholder ignores pointer events.
async function openMenu(screen: RenderResult): Promise<{ input: DOMRect; menu: DOMRect }> {
    const input = screen.container.querySelector(".widget-combobox-input-container")!;
    await page.elementLocator(input).click();
    await expect.element(screen.getByRole("option").first()).toBeVisible();
    await expect.poll(() => getComputedStyle(menu(screen)).visibility).toBe("visible");
    return { input: input.getBoundingClientRect(), menu: menu(screen).getBoundingClientRect() };
}

// The input points at the highlighted option with aria-activedescendant; aria-selected marks the selection.
function highlightedOption(screen: RenderResult): string | undefined {
    const id = screen.container.querySelector(".widget-combobox-input")!.getAttribute("aria-activedescendant");
    return id ? (document.getElementById(id)?.textContent ?? undefined) : undefined;
}

describe("Combobox menu", () => {
    test("opens below the input with the input's width", async () => {
        const screen = await renderCombobox(comboboxProps(5), 40);

        const { input, menu } = await openMenu(screen);

        expect(menu.top).toBeGreaterThanOrEqual(input.bottom);
        expect(menu.left).toBeCloseTo(input.left, 0);
        expect(menu.width).toBeCloseTo(input.width, 0);
    });

    // Known bug: flip() never moves the menu up, because size() has already squeezed it into the space below
    // (10px when the field is 60px from the bottom of the viewport). Flip to `test` when it is fixed.
    test.fails("opens above the input when there is no room below", async () => {
        const screen = await renderCombobox(comboboxProps(20), VIEWPORT_HEIGHT - 60);

        const { input } = await openMenu(screen);

        await expect
            .poll(() => menu(screen).getBoundingClientRect().bottom, { timeout: 5000 })
            .toBeLessThanOrEqual(input.top);
        expect(menu(screen).getBoundingClientRect().top).toBeGreaterThanOrEqual(VIEWPORT_PADDING);
    });

    test("caps a long list at the maximum height and scrolls inside it", async () => {
        const screen = await renderCombobox(comboboxProps(50), 40);

        const { menu: menuRect } = await openMenu(screen);

        expect(menuRect.height).toBeLessThanOrEqual(MAX_MENU_HEIGHT);
        expect(menuRect.bottom).toBeLessThanOrEqual(VIEWPORT_HEIGHT - VIEWPORT_PADDING);
        await expect.element(screen.getByRole("option", { name: "Country 50" })).toBeInTheDocument();
        await expect.element(screen.getByRole("option", { name: "Country 50" })).not.toBeInViewport();
    });

    test("scrolls the highlighted option into view while moving with the keyboard", async () => {
        const screen = await renderCombobox(comboboxProps(50), 40);
        await openMenu(screen);

        await expect.poll(() => highlightedOption(screen)).toBe("Country 1");

        for (let i = 0; i < 29; i++) {
            await userEvent.keyboard("{ArrowDown}");
        }

        await expect.poll(() => highlightedOption(screen)).toBe("Country 30");
        await expect.element(screen.getByRole("option", { name: "Country 30" })).toBeInViewport({ ratio: 1 });
    });

    test("selects the highlighted option with Enter and closes the menu", async () => {
        const props = comboboxProps(5);
        const screen = await renderCombobox(props, 40);
        await openMenu(screen);

        await expect.poll(() => highlightedOption(screen)).toBe("Country 1");

        await userEvent.keyboard("{ArrowDown}{Enter}");

        expect(props.attributeAssociation!.setValue).toHaveBeenCalledWith(expect.objectContaining({ id: "obj_2" }));
        await expect.element(screen.getByRole("option").first()).not.toBeInTheDocument();
    });
});

describe("Combobox multi selection with checkboxes", () => {
    test("shows each option once to assistive technology, with its selected state", async () => {
        const props = {
            ...comboboxProps(3),
            attributeAssociation: new ReferenceSetValueBuilder().withValue([obj("2")]).build(),
            ariaLabel: dynamic.available("Countries")
        };
        const screen = await renderCombobox(props, 40);
        await openMenu(screen);

        await expect.element(screen.getByRole("option", { name: "Country 2", selected: true })).toBeVisible();
        expect(screen.getByRole("listbox").getByRole("checkbox").elements()).toHaveLength(0);
        await expectAccessible(menu(screen));
    });

    test("shows the check mark hint while the pointer is over an unchecked box", async () => {
        const props = {
            ...comboboxProps(3),
            attributeAssociation: new ReferenceSetValueBuilder().withValue([obj("2")]).build()
        };
        const screen = await renderCombobox(props, 40);
        await openMenu(screen);
        const option = screen.getByRole("option", { name: "Country 1" }).element();
        const input = option.querySelector("input")!;
        const checkMark = (): string => getComputedStyle(input, "::after").content;

        expect(checkMark()).toBe("none");

        const box = input.getBoundingClientRect();
        const row = option.getBoundingClientRect();
        await page.elementLocator(option).hover({
            position: { x: box.x - row.x + box.width / 2, y: box.y - row.y + box.height / 2 }
        });

        await expect.poll(checkMark).toBe('""');
    });

    test("toggles an option when its checkbox is clicked", async () => {
        const props = {
            ...comboboxProps(3),
            attributeAssociation: new ReferenceSetValueBuilder().withValue([obj("2")]).build()
        };
        const screen = await renderCombobox(props, 40);
        await openMenu(screen);

        const option = screen.getByRole("option", { name: "Country 1" }).element();
        const box = option.querySelector("input")!.getBoundingClientRect();
        const row = option.getBoundingClientRect();
        await page.elementLocator(option).click({
            position: { x: box.x - row.x + box.width / 2, y: box.y - row.y + box.height / 2 }
        });

        expect(props.attributeAssociation.setValue).toHaveBeenCalledWith([
            expect.objectContaining({ id: "obj_2" }),
            expect.objectContaining({ id: "obj_1" })
        ]);
    });
});
