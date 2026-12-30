import { ReactElement, useReducer } from "react";
import { describe, expect, test } from "vitest";
import { Locator, page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import {
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    listWidget,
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

describe("Combobox with text that does not fit the field", () => {
    const LONG = "A very long country caption that does not fit in a narrow column";
    const OTHER_LONG = "Another country caption that is also too long for a narrow column";
    const SHORT = "Peru";
    const CAPTIONS = [LONG, SHORT, OTHER_LONG];
    const [long, short] = CAPTIONS.map((_, i) => obj(String(i + 1)));
    // Longer than the hover delay in src/hooks/useCaptionTooltip.ts.
    const LONGER_THAN_HOVER_DELAY = 500;

    type Association = ReferenceValueBuilder | ReferenceSetValueBuilder;

    interface FieldOptions {
        props?: Partial<ComboboxContainerProps>;
        width?: number;
        clipped?: boolean;
        top?: number;
        /** Leaves the new value out after setValue, as before the client's next render. */
        isValuePending?: boolean;
    }

    function single(value?: typeof long): ReferenceValueBuilder {
        return new ReferenceValueBuilder().withValue(value);
    }

    function multi(...values: Array<typeof long>): ReferenceSetValueBuilder {
        return new ReferenceSetValueBuilder().withValue(values);
    }

    // Re-renders after setValue, as the Mendix client does.
    function Field({
        association,
        props,
        isValuePending
    }: {
        association: Association;
        props: ComboboxContainerProps;
        isValuePending?: boolean;
    }): ReactElement {
        const [, rerender] = useReducer((count: number) => count + 1, 0);
        const value = association.build();
        const setValue = (next: never): void => {
            value.setValue(next);
            if (!isValuePending) {
                rerender();
            }
        };
        return <Combobox {...props} attributeAssociation={{ ...value, setValue } as typeof value} />;
    }

    async function renderField(association: Association, options: FieldOptions = {}): Promise<RenderResult> {
        const props = comboboxProps(CAPTIONS.length);
        props.optionsSourceAssociationCaptionExpression!.get = item =>
            dynamic.available(CAPTIONS[Number(item.id.slice(4)) - 1]);
        Object.assign(props, options.props);
        await page.viewport(1280, VIEWPORT_HEIGHT);
        const screen = await render(
            <div>
                <button>Before</button>
                <div
                    data-testid="column"
                    style={{
                        position: "absolute",
                        top: options.top ?? 300,
                        left: 40,
                        width: options.width ?? 200,
                        overflow: options.clipped ? "hidden" : undefined
                    }}
                >
                    <Field association={association} props={props} isValuePending={options.isValuePending} />
                </div>
                <button style={{ position: "absolute", top: 700, left: 40 }}>After</button>
            </div>
        );
        // The mouse stays where the previous test left it, which can be over the new field.
        await screen.getByRole("button", { name: "After" }).hover();
        return screen;
    }

    function field(screen: RenderResult): Locator {
        return page.elementLocator(screen.container.querySelector(".widget-combobox")!);
    }

    function tooltip(screen: RenderResult): Locator {
        return screen.getByRole("tooltip");
    }

    async function leaveWithMouse(screen: RenderResult): Promise<void> {
        await screen.getByRole("button", { name: "After" }).hover();
    }

    async function tabToField(screen: RenderResult): Promise<void> {
        (screen.getByRole("button", { name: "Before" }).element() as HTMLElement).focus();
        await userEvent.keyboard("{Tab}");
    }

    async function outlastHoverDelay(): Promise<void> {
        const start = performance.now();
        await expect.poll(() => performance.now() - start).toBeGreaterThan(LONGER_THAN_HOVER_DELAY);
    }

    async function expectNoTooltip(screen: RenderResult): Promise<void> {
        await outlastHoverDelay();
        expect(tooltip(screen).query()).toBeNull();
    }

    describe("shows the full text", () => {
        test("on hover, without opening the menu", async () => {
            const screen = await renderField(single(long));

            await field(screen).hover();

            await expect.element(tooltip(screen)).toBeVisible();
            await expect.element(tooltip(screen)).toHaveTextContent(LONG);
            await expect.element(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
        });

        test("on keyboard focus, without opening the menu", async () => {
            const screen = await renderField(single(long));

            await tabToField(screen);

            await expect.element(screen.getByRole("combobox")).toHaveFocus();
            await expect.element(tooltip(screen)).toBeVisible();
            await expect.element(tooltip(screen)).toHaveTextContent(LONG);
            await expect.element(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "false");
        });

        test.each([
            ["the captions of a multi select shown as text", multi(short, long), {}, `${SHORT}, ${LONG}`],
            ["the placeholder", single(), { emptyOptionText: dynamic.available(OTHER_LONG) }, OTHER_LONG],
            [
                "the caption when only the list items have custom content",
                single(long),
                {
                    optionsSourceAssociationCustomContentType: "listItem",
                    optionsSourceAssociationCustomContent: listWidget(() => <b>Custom</b>)
                },
                LONG
            ]
        ] as Array<[string, Association, Partial<ComboboxContainerProps>, string]>)(
            "for %s",
            async (_, association, props, text) => {
                const screen = await renderField(association, { props });

                await field(screen).hover();
                await expect.element(tooltip(screen)).toHaveTextContent(text);

                await leaveWithMouse(screen);
                await expect.element(tooltip(screen)).not.toBeInTheDocument();

                await tabToField(screen);
                await expect.element(tooltip(screen)).toHaveTextContent(text);
            }
        );

        test.each(["bordered", "text"] as const)(
            "of a read-only field with style '%s' on hover only",
            async readOnlyStyle => {
                const screen = await renderField(single(long).isReadOnly(), { props: { readOnlyStyle } });

                await field(screen).hover();
                await expect.element(tooltip(screen)).toHaveTextContent(LONG);

                await leaveWithMouse(screen);
                await tabToField(screen);
                await expect.element(screen.getByRole("button", { name: "After" })).toHaveFocus();
                await expectNoTooltip(screen);
            }
        );

        test("when only a fraction of a pixel is cut off", async () => {
            const screen = await renderField(single(long));
            const column = screen.getByTestId("column").element() as HTMLElement;
            column.style.width = "max-content";
            column.style.width = `${column.getBoundingClientRect().width - 0.1}px`;

            await field(screen).hover();

            await expect.element(tooltip(screen)).toHaveTextContent(LONG);
        });

        test("outside a parent that clips its content", async () => {
            const screen = await renderField(single(long), { clipped: true });

            await field(screen).hover();
            await expect.element(tooltip(screen)).toBeVisible();

            const box = tooltip(screen).element().getBoundingClientRect();
            const column = screen.getByTestId("column").element().getBoundingClientRect();
            expect(box.bottom).toBeLessThanOrEqual(column.top + 1);
            expect(box.right).toBeGreaterThan(column.right);
            const atFarEdge = document.elementFromPoint(box.right - 4, box.top + box.height / 2);
            expect(tooltip(screen).element().contains(atFarEdge)).toBe(true);
        });

        test("below the field when there is no room above it", async () => {
            const screen = await renderField(single(long), { top: 4 });

            await field(screen).hover();
            await expect.element(tooltip(screen)).toBeVisible();

            const box = tooltip(screen).element().getBoundingClientRect();
            expect(box.top).toBeGreaterThanOrEqual(field(screen).element().getBoundingClientRect().bottom - 1);
        });
    });

    describe("shows no tooltip", () => {
        test("when the caption fits", async () => {
            const screen = await renderField(single(short));

            await field(screen).hover();
            await expectNoTooltip(screen);

            await tabToField(screen);
            await expectNoTooltip(screen);
        });

        test("once the field is wide enough", async () => {
            const screen = await renderField(single(long));
            await field(screen).hover();
            await expect.element(tooltip(screen)).toBeVisible();
            await leaveWithMouse(screen);

            (screen.getByTestId("column").element() as HTMLElement).style.width = "900px";

            await field(screen).hover();
            await expectNoTooltip(screen);
            await tabToField(screen);
            await expectNoTooltip(screen);
        });

        test.each([
            ["selected items shown as labels", multi(short, long), { selectedItemsStyle: "boxes" }],
            [
                "custom content in the field",
                single(long),
                {
                    optionsSourceAssociationCustomContentType: "yes",
                    optionsSourceAssociationCustomContent: listWidget(() => (
                        <div style={{ overflow: "hidden", whiteSpace: "nowrap" }}>{LONG}</div>
                    ))
                }
            ]
        ] as Array<[string, Association, Partial<ComboboxContainerProps>]>)("for %s", async (_, association, props) => {
            const screen = await renderField(association, { props });

            await field(screen).hover();
            await expectNoTooltip(screen);

            await leaveWithMouse(screen);
            (screen.getByRole("combobox").element() as HTMLElement).focus();
            await expectNoTooltip(screen);
        });
    });

    describe("closes the tooltip", () => {
        test("only when both the mouse and keyboard focus have left", async () => {
            const screen = await renderField(single(long));
            await field(screen).hover();
            await tabToField(screen);
            await expect.element(tooltip(screen)).toBeVisible();

            await leaveWithMouse(screen);
            await outlastHoverDelay();
            await expect.element(tooltip(screen)).toBeVisible();

            (screen.getByRole("button", { name: "After" }).element() as HTMLElement).focus();
            await expect.element(tooltip(screen)).not.toBeInTheDocument();
        });

        test("but not while the mouse moves from the field onto it", async () => {
            const screen = await renderField(single(long));
            await field(screen).hover();
            await expect.element(tooltip(screen)).toBeVisible();

            // hover() jumps to its target, so stop between the field and the text of the tooltip first.
            await field(screen).hover({ position: { x: 20, y: -2 }, force: true });
            await tooltip(screen).hover();
            await outlastHoverDelay();
            await expect.element(tooltip(screen)).toBeVisible();

            await leaveWithMouse(screen);
            await expect.element(tooltip(screen)).not.toBeInTheDocument();
        });

        test.each([
            ["keyboard focus", tabToField],
            ["hover", (screen: RenderResult) => field(screen).hover()]
        ])("on Escape after %s, and keeps the selection", async (_, open) => {
            const association = single(long);
            const screen = await renderField(association);
            await open(screen);
            await expect.element(tooltip(screen)).toBeVisible();
            const focused = document.activeElement;

            await userEvent.keyboard("{Escape}");

            await expect.element(tooltip(screen)).not.toBeInTheDocument();
            expect(document.activeElement).toBe(focused);
            expect(association.build().setValue).not.toHaveBeenCalled();
            await expectNoTooltip(screen);
        });

        test.each([
            ["an arrow key", (_: RenderResult) => userEvent.keyboard("{ArrowDown}")],
            ["typing", (_: RenderResult) => userEvent.keyboard("a")],
            ["a click", (screen: RenderResult) => field(screen).click()]
        ])("when %s opens the menu", async (_, open) => {
            const screen = await renderField(single(long));
            await tabToField(screen);
            await expect.element(tooltip(screen)).toBeVisible();

            await open(screen);

            await expect.element(screen.getByRole("option").first()).toBeVisible();
            await expect.element(tooltip(screen)).not.toBeInTheDocument();
        });

        test("when the value changes", async () => {
            const association = single(long);
            const screen = await renderField(association);
            await tabToField(screen);
            await expect.element(tooltip(screen)).toHaveTextContent(LONG);

            // Backspace in the empty input clears the selection, which shows the placeholder.
            await userEvent.keyboard("{Backspace}");

            await expect.element(screen.getByText("Select a country")).toBeVisible();
            await expectNoTooltip(screen);
        });
    });

    describe("does not open the tooltip", () => {
        test("after an option is picked with the keyboard", async () => {
            const screen = await renderField(single(short));
            await tabToField(screen);

            await userEvent.keyboard("{ArrowDown}");
            await expect.element(screen.getByRole("option").first()).toBeVisible();
            // The menu opens with the first option highlighted.
            await userEvent.keyboard("{Enter}");

            await expect.element(screen.getByText(LONG)).toBeVisible();
            await expectNoTooltip(screen);
        });

        test("after an option is picked with the mouse", async () => {
            const screen = await renderField(single(short));
            await field(screen).click();

            await screen.getByRole("option", { name: OTHER_LONG }).click();

            await expect.element(screen.getByText(OTHER_LONG)).toBeVisible();
            await expectNoTooltip(screen);
        });

        test("when a click on the clear button focuses the input", async () => {
            const screen = await renderField(single(long), { isValuePending: true });

            await screen.getByRole("button", { name: "Clear selection" }).click();

            await expect.element(screen.getByRole("combobox")).toHaveFocus();
            await expectNoTooltip(screen);

            // Keyboard focus still opens it afterwards.
            await tabToField(screen);
            await expect.element(tooltip(screen)).toHaveTextContent(LONG);
        });

        test("when the menu was open under a resting mouse during a keyboard pick", async () => {
            const screen = await renderField(single(short));
            await field(screen).hover({ position: { x: 40, y: 70 }, force: true });
            await tabToField(screen);

            await userEvent.keyboard("{ArrowDown}");
            await expect.element(screen.getByRole("option").first()).toBeVisible();
            await outlastHoverDelay();
            await userEvent.keyboard("{Enter}");

            await expect.element(screen.getByText(LONG)).toBeVisible();
            await expectNoTooltip(screen);
        });
    });

    test("closes a tooltip that opened under a resting mouse when the user tabs away", async () => {
        const screen = await renderField(single(long));
        await field(screen).hover({ position: { x: 20, y: -15 }, force: true });
        await tabToField(screen);
        await expect.element(tooltip(screen)).toBeVisible();
        await outlastHoverDelay();

        (screen.getByRole("button", { name: "After" }).element() as HTMLElement).focus();

        await expect.element(tooltip(screen)).not.toBeInTheDocument();
    });

    describe("describes the input", () => {
        test("with the full caption while the tooltip is open", async () => {
            const screen = await renderField(single(long), { props: { ariaLabel: dynamic.available("Country") } });
            await expect.element(screen.getByRole("combobox")).not.toHaveAttribute("aria-describedby");

            await tabToField(screen);
            await expect.element(screen.getByRole("combobox")).toHaveAccessibleDescription(LONG);
            await expectAccessible(screen.container.querySelector(".widget-combobox")!);

            await userEvent.keyboard("{Escape}");
            await expect.element(screen.getByRole("combobox")).not.toHaveAttribute("aria-describedby");
        });

        test("with the validation message and the full caption", async () => {
            const screen = await renderField(single(long).withValidation("Pick another country"));
            await expect.element(screen.getByRole("combobox")).toHaveAccessibleDescription("Pick another country");

            await tabToField(screen);

            await expect
                .element(screen.getByRole("combobox"))
                .toHaveAccessibleDescription(`Pick another country ${LONG}`);
        });
    });
});
