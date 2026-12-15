import { ListValue, ObjectItem, SelectionMultiValue } from "mendix";
import { ReactElement, ReactNode, useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { Locator, page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import {
    dynamic,
    listExpression,
    listWidget,
    ListValueBuilder,
    obj,
    SelectionMultiValueBuilder
} from "@mendix/widget-plugin-test-utils";
import { Gallery } from "../../gallery-web/src/Gallery";
import { mockContainerProps, mockTexts } from "../../gallery-web/src/utils/mock-container-props";
import { SelectionHelper } from "../src/SelectionHelper";
import type { SelectionHelperContainerProps } from "../typings/SelectionHelperProps";

const PAGE_SIZE = 4;
const ITEM_NUMBERS = Array.from({ length: PAGE_SIZE }, (_, i) => i + 1);

function items(prefix: string): ListValue {
    return new ListValueBuilder().withItems(ITEM_NUMBERS.map(n => obj(`${prefix}${n}`))).build();
}

// Studio Pro hides the custom placeholders in check box mode and the caption in custom mode, so they stay empty.
function checkboxProps(caption: string): SelectionHelperContainerProps {
    return {
        name: "selectionHelper1",
        class: "",
        renderStyle: "checkbox",
        checkboxCaption: dynamic.available(caption),
        customAllSelected: undefined,
        customSomeSelected: undefined,
        customNoneSelected: undefined
    };
}

function customProps(): SelectionHelperContainerProps {
    return {
        name: "selectionHelper1",
        class: "",
        renderStyle: "custom",
        customAllSelected: <span>Clear the selection on this page</span>,
        customSomeSelected: <span>Select the rest of this page</span>,
        customNoneSelected: <span>Select every item on this page</span>
    };
}

// obj("Products1") has the id "obj_Products1". The visible text matches the accessible name, as axe requires.
function itemLabel(gallery: string, item: ObjectItem): string {
    return `${gallery} item ${item.id.slice(-1)}`;
}

// The Mendix runtime passes a new selection value after setSelection; this host does the same.
function GalleryWithSelection(props: { name: string; header: ReactNode }): ReactElement {
    const [datasource] = useState(() => items(props.name));
    const [selected, setSelected] = useState<ObjectItem[]>([]);
    const itemSelection: SelectionMultiValue = {
        ...new SelectionMultiValueBuilder().withSelected(selected).build(),
        setSelection: setSelected
    };

    return (
        <section aria-label={props.name}>
            <Gallery
                {...mockContainerProps()}
                name={props.name}
                datasource={datasource}
                texts={mockTexts({ ariaLabelListBox: props.name })}
                itemSelection={itemSelection}
                itemSelectionMode="toggle"
                selectionCountPosition="off"
                filtersPlaceholder={props.header}
                content={listWidget(item => (
                    <div style={{ height: 60 }}>{itemLabel(props.name, item)}</div>
                ))}
                ariaLabelItem={listExpression(item => itemLabel(props.name, item))}
            />
        </section>
    );
}

async function renderInGallery(props: SelectionHelperContainerProps): Promise<RenderResult> {
    const screen = await render(<GalleryWithSelection name="Products" header={<SelectionHelper {...props} />} />);
    await expect.element(item(screen, "Products", 1)).toBeVisible();
    return screen;
}

function item(screen: RenderResult, gallery: string, n: number): Locator {
    return screen.getByRole("option", { name: `${gallery} item ${n}`, exact: true });
}

async function expectSelected(screen: RenderResult, gallery: string, selected: number[]): Promise<void> {
    for (const n of ITEM_NUMBERS) {
        await expect.element(item(screen, gallery, n)).toHaveAttribute("aria-selected", String(selected.includes(n)));
    }
}

function isIndeterminate(checkbox: Locator): boolean {
    return (checkbox.element() as HTMLInputElement).indeterminate;
}

describe("SelectionHelper check box", () => {
    test("is unchecked with nothing selected, mixed with some items selected and checked with the whole page", async () => {
        const screen = await renderInGallery(checkboxProps("Select all products"));
        const checkbox = screen.getByRole("checkbox", { name: "Select all products", exact: true });

        await expect.element(checkbox).not.toBeChecked();
        expect(isIndeterminate(checkbox)).toBe(false);
        await expectAccessible(screen.container);

        await item(screen, "Products", 2).click();
        await expectSelected(screen, "Products", [2]);
        await expect.element(checkbox).toBePartiallyChecked();
        expect(isIndeterminate(checkbox)).toBe(true);
        await expectAccessible(screen.container);

        for (const n of [1, 3, 4]) {
            await item(screen, "Products", n).click();
        }
        await expectSelected(screen, "Products", ITEM_NUMBERS);
        await expect.element(checkbox).toBeChecked();
        expect(isIndeterminate(checkbox)).toBe(false);
        await expectAccessible(screen.container);
    });

    test("the caption, the check box and Space select and deselect the whole page, with a visible focus ring", async () => {
        const screen = await renderInGallery(checkboxProps("Select all products"));
        const checkbox = screen.getByRole("checkbox", { name: "Select all products", exact: true });

        await screen.getByText("Select all products", { exact: true }).click();
        await expectSelected(screen, "Products", ITEM_NUMBERS);

        await checkbox.click();
        await expectSelected(screen, "Products", []);

        await item(screen, "Products", 3).click();
        await expectSelected(screen, "Products", [3]);

        // From Chrome 159, Tab after blur() continues from the blurred item, so start from a button before the widget.
        const before = document.createElement("button");
        before.textContent = "Before the gallery";
        document.body.insertBefore(before, screen.container);
        before.focus();
        await userEvent.tab();
        await expect.element(checkbox).toHaveFocus();
        before.remove();
        expect(checkbox.element().matches(":focus-visible")).toBe(true);
        const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(checkbox.element());
        expect((outlineStyle !== "none" && parseFloat(outlineWidth) > 0) || boxShadow !== "none").toBe(true);

        await userEvent.keyboard(" ");
        await expectSelected(screen, "Products", ITEM_NUMBERS);
        await userEvent.keyboard(" ");
        await expectSelected(screen, "Products", []);
    });

    // The label's id comes from Date.now(), so two helpers mounted in the same millisecond share it.
    test.fails("two helpers on one page each label their own check box", async () => {
        // Stands for "mounted in the same millisecond"; without it, the two mounts only sometimes share one.
        vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);
        const screen = await render(
            <div>
                <GalleryWithSelection
                    name="Products"
                    header={<SelectionHelper {...checkboxProps("Select all products")} />}
                />
                <GalleryWithSelection
                    name="Orders"
                    header={<SelectionHelper {...checkboxProps("Select all orders")} />}
                />
            </div>
        );
        await expect.element(item(screen, "Orders", 1)).toBeVisible();

        await screen.getByText("Select all orders", { exact: true }).click();

        await expectSelected(screen, "Orders", ITEM_NUMBERS);
        await expectSelected(screen, "Products", []);
        await expect
            .element(screen.getByRole("region", { name: "Orders" }).getByRole("checkbox"))
            .toHaveAccessibleName("Select all orders");
    });
});

describe("SelectionHelper custom content", () => {
    test("shows the content for the selection state, and a click selects or deselects the whole page", async () => {
        const screen = await renderInGallery(customProps());

        await expect.element(screen.getByText("Select every item on this page")).toBeVisible();
        await expectAccessible(screen.container);

        await item(screen, "Products", 1).click();
        await expect.element(screen.getByText("Select the rest of this page")).toBeVisible();

        await screen.getByText("Select the rest of this page").click();
        await expectSelected(screen, "Products", ITEM_NUMBERS);
        await expect.element(screen.getByText("Clear the selection on this page")).toBeVisible();

        await screen.getByText("Clear the selection on this page").click();
        await expectSelected(screen, "Products", []);
    });

    // The custom content handles Enter and Space but has no tabIndex or role, so the keyboard can't reach it.
    test.fails("a keyboard user can reach the custom content with Tab and toggle it with Enter and Space", async () => {
        const screen = await renderInGallery(customProps());
        const control = screen.getByRole("button", { name: "Select every item on this page" });

        (document.activeElement as HTMLElement).blur();
        await userEvent.tab();
        await expect.element(control).toHaveFocus();

        await userEvent.keyboard("{Enter}");
        await expectSelected(screen, "Products", ITEM_NUMBERS);
        await userEvent.keyboard(" ");
        await expectSelected(screen, "Products", []);
    });
});

test("outside a gallery or data grid with multi-selection it shows an error", async () => {
    await page.viewport(1280, 800);
    const screen = await render(<SelectionHelper {...checkboxProps("Select all products")} />);

    await expect
        .element(screen.getByText(/should be placed within the header section of the Data Grid 2 or the Gallery/))
        .toBeVisible();
    await expect.element(screen.getByRole("checkbox")).not.toBeInTheDocument();
    await expectAccessible(screen.container);
});
