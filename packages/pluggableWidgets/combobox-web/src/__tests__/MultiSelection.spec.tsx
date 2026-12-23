import "@testing-library/jest-dom";
jest.mock("../hooks/useFloatingMenu");
import { act, fireEvent, render, RenderResult, waitFor } from "@testing-library/react";
import { resetIdCounter } from "downshift";
import { ListValue } from "mendix";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    obj,
    ReferenceSetValueBuilder,
    setupIntersectionObserverStub
} from "@mendix/widget-plugin-test-utils";
import { ComboboxContainerProps } from "../../typings/ComboboxProps";
import Combobox from "../Combobox";
import { comboboxTextDefaults } from "../core/system-texts.defaults";

async function getInput(component: RenderResult): Promise<HTMLInputElement> {
    return (await component.findByRole("combobox")) as HTMLInputElement;
}

describe("Combo box (Association)", () => {
    beforeAll(() => {
        setupIntersectionObserverStub();
    });
    let defaultProps: ComboboxContainerProps;
    let association: ReferenceSetValueBuilder;
    // setValue leaves the rendered value untouched; the client re-renders with a new one.
    function rerenderWithNewValue(component: RenderResult): void {
        defaultProps = { ...defaultProps, attributeAssociation: association.build() };
        component.rerender(<Combobox {...defaultProps} />);
    }
    beforeEach(() => {
        resetIdCounter();
        association = new ReferenceSetValueBuilder().withValue([obj("111")]);
        defaultProps = {
            name: "comboBox",
            id: "comboBox1",
            source: "context",
            optionsSourceType: "association",
            attributeAssociation: association.build(),
            attributeEnumeration: new EditableValueBuilder<string>().build(),
            attributeBoolean: new EditableValueBuilder<boolean>().build(),
            optionsSourceAssociationDataSource: list([obj("111"), obj("222"), obj("333"), obj("444")]),
            optionsSourceAssociationCaptionType: "expression",
            optionsSourceAssociationCaptionAttribute: new ListAttributeValueBuilder<string>().build(),
            optionsSourceAssociationCaptionExpression: listExpression(() => "$currentObject/CountryName"),
            optionsSourceAssociationCustomContentType: "no",
            optionsSourceAssociationCustomContent: undefined,
            emptyOptionText: dynamic.available("Select an option 111"),
            ariaRequired: dynamic.available(true),
            clearable: true,
            filterType: "contains",
            selectedItemsStyle: "text",
            readOnlyStyle: "bordered",
            lazyLoading: false,
            loadingType: "spinner",
            noOptionsText: dynamic.available("no options found"),
            selectAllButton: true, // Causes +1 option to be added to the menu
            selectionMethod: "checkbox",
            texts: mockTexts(comboboxTextDefaults, {
                selectAllButtonCaption: "Select All",
                a11yOptionsAvailable: "Options available: {1}",
                a11yInstructions: "a11yInstructions"
            }),
            showFooter: false,
            databaseAttributeString: new EditableValueBuilder<string | Big>().build(),
            optionsSourceDatabaseCaptionType: "attribute",
            optionsSourceDatabaseCustomContentType: "yes",
            staticDataSourceCustomContentType: "no",
            staticAttribute: new EditableValueBuilder<string>().build(),
            optionsSourceStaticDataSource: [
                {
                    staticDataSourceValue: dynamic.available("value1"),
                    staticDataSourceCustomContent: undefined,
                    staticDataSourceCaption: dynamic.available("caption1")
                },
                {
                    staticDataSourceValue: dynamic.available("value2"),
                    staticDataSourceCustomContent: undefined,
                    staticDataSourceCaption: dynamic.available("caption2")
                }
            ],
            selectedItemsSorting: "none",
            customEditability: "default",
            customEditabilityExpression: dynamic.available(false),
            filterInputDebounceInterval: 200
        };
        if (defaultProps.optionsSourceAssociationCaptionType === "expression") {
            defaultProps.optionsSourceAssociationCaptionExpression!.get = i => dynamic.available(`${i.id}`);
        }
    });

    it("renders combobox widget", () => {
        const component = render(<Combobox {...defaultProps} />);
        expect(component.container).toMatchSnapshot();
    });
    it("renders placeholder component in case of unavailable status", () => {
        defaultProps.attributeAssociation = new ReferenceSetValueBuilder().isUnavailable().build();
        const { container } = render(<Combobox {...defaultProps} />);
        expect(container.getElementsByClassName("widget-combobox-placeholder")).toHaveLength(1);
    });
    it("positions the open menu via floating-ui (applies floatingStyles to the menu)", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const input = await getInput(component);
        fireEvent.click(input);
        await waitFor(() => {
            expect(component.getAllByRole("option")).toHaveLength(4);
        });
        const menu = component.container.querySelector(".widget-combobox-menu") as HTMLElement;
        expect(menu.style.getPropertyValue("--this-is-mocked-from-unit-tests")).toEqual("true");
    });
    it("toggles combobox menu on: input CLICK(focus) / BLUR", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const input = await getInput(component);
        await fireEvent.click(input);
        await waitFor(() => {
            expect(component.getAllByRole("option")).toHaveLength(4);
        });
        fireEvent.blur(input);
        expect(component.queryAllByRole("option")).toHaveLength(0);
        expect(component.container).toMatchSnapshot();
    });
    it("toggles combobox menu on: input TOGGLE BUTTON", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const toggleButton = await component.container.querySelector(".widget-combobox-down-arrow")!;

        fireEvent.click(toggleButton);
        waitFor(() => {
            expect(component.getAllByRole("option")).toHaveLength(4);
        });
        fireEvent.click(toggleButton);
        expect(component.queryAllByRole("option")).toHaveLength(0);
        expect(component.container).toMatchSnapshot();
    });
    it("adds new item to inital selected item", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const input = await getInput(component);

        fireEvent.click(input);
        waitFor(() => {
            expect(component.queryAllByRole("option")).toHaveLength(4);
        });
        const option1 = await component.findByText("obj_222");
        fireEvent.click(option1);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith([
            { id: "obj_111" },
            { id: "obj_222" }
        ]);
    });
    it("selects an option when the pointer moves onto it right before the click", async () => {
        const component = render(<Combobox {...defaultProps} />);
        // The Mendix client re-renders with the new value as soon as it is set.
        (defaultProps.attributeAssociation!.setValue as jest.Mock).mockImplementation(value => {
            association.withValue(value);
            rerenderWithNewValue(component);
        });
        fireEvent.click(await getInput(component));
        const option = await component.findByRole("option", { name: "obj_222" });

        act(() => {
            option.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
            option.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        });

        expect(component.getByRole("option", { name: "obj_222" })).toHaveAttribute("aria-selected", "true");
    });

    it("removes selected item", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const input = await getInput(component);
        fireEvent.click(input);
        await waitFor(() => {
            expect(component.queryAllByRole("option")).toHaveLength(4);
        });
        const option1 = await component.findByText("obj_222");
        fireEvent.click(option1);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith([
            { id: "obj_111" },
            { id: "obj_222" }
        ]);
        rerenderWithNewValue(component);

        const clearButton = await component.container.getElementsByClassName("widget-combobox-clear-button")[0];
        fireEvent.click(clearButton);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith([]);
    });
    it.each([
        ["the default text", undefined, "obj_222 has been removed."],
        ["a translated text", "Waarde {1} is verwijderd.", "Waarde obj_222 is verwijderd."]
    ])("announces the removed value with %s", async (_, a11yValueRemoved, expected) => {
        association = new ReferenceSetValueBuilder().withValue([obj("111"), obj("222")]);
        defaultProps.attributeAssociation = association.build();
        defaultProps.selectedItemsStyle = "boxes";
        if (a11yValueRemoved) {
            defaultProps.texts = mockTexts(comboboxTextDefaults, { a11yValueRemoved });
        }
        const component = render(<Combobox {...defaultProps} />);
        fireEvent.click(component.getAllByRole("button", { name: "Remove value" })[1]);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith([{ id: "obj_111" }]);
        rerenderWithNewValue(component);

        await waitFor(() => {
            expect(document.getElementById("a11y-status-message")).toHaveTextContent(expected);
        });
    });
    describe("live region after a selection change", () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        it("keeps announcing the removed value while other values stay selected", () => {
            association = new ReferenceSetValueBuilder().withValue([obj("111"), obj("222")]);
            defaultProps.attributeAssociation = association.build();
            defaultProps.selectedItemsStyle = "boxes";
            const component = render(<Combobox {...defaultProps} />);
            fireEvent.click(component.getAllByRole("button", { name: "Remove value" })[0]);
            rerenderWithNewValue(component);
            act(() => jest.advanceTimersByTime(400));

            expect(document.getElementById("a11y-status-message")).toHaveTextContent(/^obj_111 has been removed\.$/);
        });
        it("announces the status when the menu opens after the last value was removed", () => {
            defaultProps.selectedItemsStyle = "boxes";
            const component = render(<Combobox {...defaultProps} />);
            fireEvent.click(component.getByRole("button", { name: "Remove value" }));
            rerenderWithNewValue(component);
            act(() => jest.advanceTimersByTime(400));
            expect(document.getElementById("a11y-status-message")).toHaveTextContent(/^obj_111 has been removed\.$/);
            act(() => jest.advanceTimersByTime(1000));

            fireEvent.click(component.getByRole("combobox"));
            act(() => jest.advanceTimersByTime(400));

            expect(document.getElementById("a11y-status-message")).toHaveTextContent(
                /^Options available: 4\. a11yInstructions$/
            );
        });
        it("announces the selected values, separated by a comma and a space, after selecting from the menu", () => {
            defaultProps.selectAllButton = false;
            const component = render(<Combobox {...defaultProps} />);
            fireEvent.click(component.getByRole("combobox"));
            act(() => jest.advanceTimersByTime(400));
            fireEvent.click(component.getByRole("option", { name: "obj_222" }));
            rerenderWithNewValue(component);
            act(() => jest.advanceTimersByTime(400));

            expect(document.getElementById("a11y-status-message")).toHaveTextContent(
                /^Selected value: obj_111, obj_222\./
            );
        });
    });
    it("names the clear and remove buttons with their system texts", async () => {
        defaultProps.attributeAssociation = new ReferenceSetValueBuilder().withValue([obj("111"), obj("222")]).build();
        defaultProps.selectedItemsStyle = "boxes";
        defaultProps.texts = mockTexts(comboboxTextDefaults, {
            clearButtonAriaLabel: "Selectie wissen",
            removeValueAriaLabel: "Waarde verwijderen"
        });
        const component = render(<Combobox {...defaultProps} />);

        expect(await component.findByRole("button", { name: "Selectie wissen" })).toBeInTheDocument();
        expect(component.getAllByRole("button", { name: "Waarde verwijderen" })).toHaveLength(2);
    });
    it("shows the select all caption from the system texts", async () => {
        defaultProps.texts = mockTexts(comboboxTextDefaults, { selectAllButtonCaption: "Selecteer alles" });
        const component = render(<Combobox {...defaultProps} />);
        fireEvent.click(await getInput(component));

        expect(await component.findByText("Selecteer alles")).toBeInTheDocument();
    });
    it("announces the no-options status message when no options text is empty", async () => {
        defaultProps.selectAllButton = false;
        defaultProps.optionsSourceAssociationDataSource = list([]);
        defaultProps.noOptionsText = dynamic.available("");
        defaultProps.texts = mockTexts(comboboxTextDefaults, { a11yNoOptions: "Geen opties beschikbaar." });
        const component = render(<Combobox {...defaultProps} />);
        fireEvent.click(await getInput(component));

        expect(component.queryAllByRole("option")).toHaveLength(0);
        await waitFor(() => {
            expect(document.getElementById("a11y-status-message")).toHaveTextContent("Geen opties beschikbaar.");
        });
    });
    it("announces the selected values, the number of options and the instructions", async () => {
        defaultProps.attributeAssociation = new ReferenceSetValueBuilder().withValue([obj("111")]).build();
        defaultProps.texts = mockTexts(comboboxTextDefaults, {
            a11ySelectedValue: "Geselecteerde waarde: {1}",
            a11yOptionsAvailable: "Aantal beschikbare opties: {1}",
            a11yInstructions: "Gebruik de pijltjestoetsen."
        });
        const component = render(<Combobox {...defaultProps} />);
        fireEvent.click(await getInput(component));

        await waitFor(() => {
            expect(document.getElementById("a11y-status-message")).toHaveTextContent(
                /^Geselecteerde waarde: .+\. Aantal beschikbare opties: 4\. Gebruik de pijltjestoetsen\.$/
            );
        });
    });
    it("selects all items with the Select All button", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const input = await getInput(component);
        fireEvent.click(input);
        await waitFor(() => {
            expect(component.queryAllByRole("option")).toHaveLength(4);
        });
        const selectAllButton = await component.container.querySelector(".widget-combobox-menu-header input")!; // component.queryAllByRole("option")[0];
        expect(defaultProps.attributeAssociation?.value).toHaveLength(1);
        fireEvent.click(selectAllButton);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith([
            { id: "obj_111" },
            { id: "obj_222" },
            { id: "obj_333" },
            { id: "obj_444" }
        ]);
    });

    describe("filter input keys vs chip navigation (WC-3347)", () => {
        // These assert WHERE the key goes: text editing in the filter input, or focus
        // transfer to the selected items (chips). jsdom does not perform native text
        // deletion on keyDown, so chip activation is the observable under test.
        async function setup(
            overrides: Partial<ComboboxContainerProps> = {}
        ): Promise<{ component: RenderResult; input: HTMLInputElement }> {
            const component = render(<Combobox {...defaultProps} selectedItemsStyle="boxes" {...overrides} />);
            const input = await getInput(component);
            fireEvent.click(input);
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(4);
            });
            return { component, input };
        }

        function chips(component: RenderResult): HTMLElement[] {
            return Array.from(
                component.container.getElementsByClassName("widget-combobox-selected-item")
            ) as HTMLElement[];
        }

        function type(input: HTMLInputElement, value: string): void {
            fireEvent.change(input, { target: { value } });
        }

        it.each(["Backspace", "Delete"])(
            "keeps focus in the filter input when %s is pressed with all text selected",
            async key => {
                const { component, input } = await setup();
                type(input, "zzz");
                expect(input.value).toBe("zzz");
                input.setSelectionRange(0, 3);

                fireEvent.keyDown(input, { key });

                expect(document.activeElement).toBe(input);
                expect(chips(component).some(chip => chip === document.activeElement)).toBe(false);
            }
        );

        it("keeps focus in the filter input when Backspace is pressed with a partial selection from position 0", async () => {
            const { component, input } = await setup();
            type(input, "zzz");
            input.setSelectionRange(0, 2);

            fireEvent.keyDown(input, { key: "Backspace" });

            expect(document.activeElement).toBe(input);
            expect(chips(component).some(chip => chip === document.activeElement)).toBe(false);
        });

        it("keeps focus in the filter input when Backspace is pressed with the caret at the end of the text", async () => {
            const { component, input } = await setup();
            type(input, "zzz");
            input.setSelectionRange(3, 3);

            fireEvent.keyDown(input, { key: "Backspace" });

            expect(document.activeElement).toBe(input);
            expect(chips(component).some(chip => chip === document.activeElement)).toBe(false);
        });

        it("activates the last chip when Backspace is pressed with an empty filter input", async () => {
            const { component, input } = await setup();
            expect(input.value).toBe("");
            input.setSelectionRange(0, 0);

            fireEvent.keyDown(input, { key: "Backspace" });

            const allChips = chips(component);
            expect(allChips).toHaveLength(1);
            await waitFor(() => {
                expect(document.activeElement).toBe(allChips[allChips.length - 1]);
            });
        });

        it("does not throw when Backspace is pressed with an empty filter input and no chips", async () => {
            const { component, input } = await setup({
                attributeAssociation: new ReferenceSetValueBuilder().withValue([]).build()
            });
            expect(chips(component)).toHaveLength(0);

            expect(() => fireEvent.keyDown(input, { key: "Backspace" })).not.toThrow();
        });

        it("does not activate a chip when a modifier key is held", async () => {
            const { component, input } = await setup();
            input.setSelectionRange(0, 0);

            fireEvent.keyDown(input, { key: "Backspace", ctrlKey: true });

            expect(chips(component).some(chip => chip === document.activeElement)).toBe(false);
        });

        it("activates the last chip on ArrowLeft with a collapsed caret at position 0 in boxes style", async () => {
            const { component, input } = await setup();
            type(input, "zzz");
            input.setSelectionRange(0, 0);

            fireEvent.keyDown(input, { key: "ArrowLeft" });

            const allChips = chips(component);
            await waitFor(() => {
                expect(document.activeElement).toBe(allChips[allChips.length - 1]);
            });
        });

        it("keeps focus in the filter input on ArrowLeft when text is selected in boxes style", async () => {
            const { component, input } = await setup();
            type(input, "zzz");
            input.setSelectionRange(0, 3);

            fireEvent.keyDown(input, { key: "ArrowLeft" });

            expect(document.activeElement).toBe(input);
            expect(chips(component).some(chip => chip === document.activeElement)).toBe(false);
        });
    });

    describe("focus after keyboard chip removal", () => {
        // downshift only re-focuses a chip when its own activeIndex changes, which it does
        // not when a chip other than the last one is removed. These assert that focus stays
        // on the chip row instead of dropping to document.body.
        interface Setup {
            component: RenderResult;
            input: HTMLInputElement;
            /** Re-renders with the value the Mendix client passes after setValue, which removes the chip. */
            applyValueChange: () => void;
        }

        async function setup(objectIds: string[]): Promise<Setup> {
            const attribute = new ReferenceSetValueBuilder().withValue(objectIds.map(obj));
            const props: ComboboxContainerProps = {
                ...defaultProps,
                selectedItemsStyle: "boxes",
                attributeAssociation: attribute.build()
            };
            const component = render(<Combobox {...props} />);
            const input = await getInput(component);
            return {
                component,
                input,
                applyValueChange: () =>
                    component.rerender(<Combobox {...props} attributeAssociation={attribute.build()} />)
            };
        }

        function chips(component: RenderResult): HTMLElement[] {
            return Array.from(
                component.container.getElementsByClassName("widget-combobox-selected-item")
            ) as HTMLElement[];
        }

        function captions(component: RenderResult): string[] {
            return chips(component).map(chip => chip.textContent ?? "");
        }

        /** Walks from the filter input onto the chip at `index`, the way a keyboard user does. */
        async function focusChip(component: RenderResult, input: HTMLInputElement, index: number): Promise<void> {
            input.setSelectionRange(0, 0);
            fireEvent.keyDown(input, { key: "ArrowLeft" });
            const allChips = chips(component);
            await waitFor(() => {
                expect(document.activeElement).toBe(allChips[allChips.length - 1]);
            });

            for (let current = allChips.length - 1; current > index; current--) {
                fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
                const expected = chips(component)[current - 1];
                await waitFor(() => {
                    expect(document.activeElement).toBe(expected);
                });
            }
        }

        it.each(["Backspace", "Delete"])(
            "moves focus to the chip that took its place when %s removes a middle chip",
            async key => {
                const { component, input, applyValueChange } = await setup(["111", "222", "333"]);
                await focusChip(component, input, 1);

                fireEvent.keyDown(document.activeElement!, { key });
                applyValueChange();

                expect(captions(component)).toEqual(["obj_111", "obj_333"]);
                await waitFor(() => {
                    expect(document.activeElement).toBe(chips(component)[1]);
                });
                expect(document.activeElement).not.toBe(document.body);
            }
        );

        it.each(["Backspace", "Delete"])(
            "moves focus to the new first chip when %s removes the first chip",
            async key => {
                const { component, input, applyValueChange } = await setup(["111", "222", "333"]);
                await focusChip(component, input, 0);

                fireEvent.keyDown(document.activeElement!, { key });
                applyValueChange();

                expect(captions(component)).toEqual(["obj_222", "obj_333"]);
                await waitFor(() => {
                    expect(document.activeElement).toBe(chips(component)[0]);
                });
                expect(document.activeElement).not.toBe(document.body);
            }
        );

        it.each(["Backspace", "Delete"])(
            "moves focus to the left neighbour when %s removes the last chip",
            async key => {
                const { component, input, applyValueChange } = await setup(["111", "222", "333"]);
                await focusChip(component, input, 2);

                fireEvent.keyDown(document.activeElement!, { key });
                applyValueChange();

                expect(captions(component)).toEqual(["obj_111", "obj_222"]);
                await waitFor(() => {
                    expect(document.activeElement).toBe(chips(component)[1]);
                });
                expect(document.activeElement).not.toBe(document.body);
            }
        );

        it.each(["Backspace", "Delete"])(
            "returns focus to the filter input when %s removes the only chip",
            async key => {
                const { component, input, applyValueChange } = await setup(["111"]);
                await focusChip(component, input, 0);

                fireEvent.keyDown(document.activeElement!, { key });
                applyValueChange();

                expect(chips(component)).toHaveLength(0);
                await waitFor(() => {
                    expect(document.activeElement).toBe(input);
                });
            }
        );

        it("keeps chip navigation working after a middle chip is removed", async () => {
            const { component, input, applyValueChange } = await setup(["111", "222", "333"]);
            await focusChip(component, input, 1);

            fireEvent.keyDown(document.activeElement!, { key: "Delete" });
            applyValueChange();
            expect(captions(component)).toEqual(["obj_111", "obj_333"]);
            await waitFor(() => {
                expect(document.activeElement).toBe(chips(component)[1]);
            });

            fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });

            await waitFor(() => {
                expect(document.activeElement).toBe(chips(component)[0]);
            });
        });
    });

    describe("with lazy loading", () => {
        it("calls loadMore only when menu opens", async () => {
            const setLimit = jest.fn();
            const lazyLoadingProps: ComboboxContainerProps = {
                ...defaultProps,
                lazyLoading: true,
                optionsSourceAssociationCaptionType: "attribute",
                optionsSourceAssociationDataSource: {
                    ...defaultProps.optionsSourceAssociationDataSource,
                    hasMoreItems: true,
                    limit: 0,
                    setLimit
                } as ListValue
            };
            const component = render(<Combobox {...lazyLoadingProps} />);

            expect(component.queryAllByRole("option")).toHaveLength(0);
            expect(lazyLoadingProps.optionsSourceAssociationDataSource?.limit).toEqual(0);

            const input = await getInput(component);
            fireEvent.click(input);

            await waitFor(() => {
                expect(component.queryAllByRole("option")).toHaveLength(4);
                expect(setLimit).toHaveBeenCalledWith(100);
            });
        });
    });

    describe("typed text, highlight and menu state", () => {
        // The state reducer in useDownshiftMultiSelectProps decides what the typed text, the
        // highlight and the menu do on each event. These cases pin that behaviour at the DOM.
        async function open(component: RenderResult): Promise<HTMLInputElement> {
            const input = await getInput(component);
            fireEvent.click(input);
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(4);
            });
            return input;
        }

        function highlighted(component: RenderResult): string | undefined {
            return component.container.querySelector(".widget-combobox-item-highlighted")?.textContent ?? undefined;
        }

        function type(input: HTMLInputElement, value: string): void {
            fireEvent.change(input, { target: { value } });
        }

        it("keeps the menu open after a keyboard selection and keeps the highlight on the picked option", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            fireEvent.keyDown(input, { key: "ArrowDown" });
            fireEvent.keyDown(input, { key: "ArrowDown" });
            expect(highlighted(component)).toBe("obj_222");

            fireEvent.keyDown(input, { key: "Enter" });
            rerenderWithNewValue(component);

            expect(defaultProps.attributeAssociation?.setValue).toHaveBeenCalledWith([
                { id: "obj_111" },
                { id: "obj_222" }
            ]);
            expect(component.getAllByRole("option")).toHaveLength(4);
            expect(highlighted(component)).toBe("obj_222");
        });

        it("drops the typed text after a selection from a filtered list", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            type(input, "222");
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(1);
            });
            fireEvent.keyDown(input, { key: "ArrowDown" });

            fireEvent.keyDown(input, { key: "Enter" });
            rerenderWithNewValue(component);

            expect(defaultProps.attributeAssociation?.setValue).toHaveBeenCalledWith([
                { id: "obj_111" },
                { id: "obj_222" }
            ]);
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(4);
            });
            expect(input.value).toBe("");
            // Quirk: the reducer keeps the index of the picked option in the filtered list, and that
            // index points to the first option once the typed text is gone.
            expect(highlighted(component)).toBe("obj_111");
        });

        it("reopens without a highlight after the user left the widget", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            fireEvent.keyDown(input, { key: "ArrowDown" });
            expect(highlighted(component)).toBe("obj_111");

            fireEvent.blur(input);
            expect(component.queryAllByRole("option")).toHaveLength(0);
            fireEvent.click(input);
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(4);
            });

            expect(highlighted(component)).toBeUndefined();
        });

        it("Escape closes the menu and keeps the typed text and the selection", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            type(input, "222");

            fireEvent.keyDown(input, { key: "Escape" });

            expect(component.queryAllByRole("option")).toHaveLength(0);
            expect(defaultProps.attributeAssociation?.setValue).not.toHaveBeenCalled();
            // Quirk: unlike single mode, Escape leaves the typed text in place, so the menu reopens filtered.
            expect(input.value).toBe("222");
            fireEvent.click(input);
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(1);
            });
        });

        it("focus keeps the menu closed", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await getInput(component);

            fireEvent.focus(input);

            expect(component.queryAllByRole("option")).toHaveLength(0);
        });
    });
});
