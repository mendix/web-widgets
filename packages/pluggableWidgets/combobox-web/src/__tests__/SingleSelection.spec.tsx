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
    ReferenceValueBuilder,
    setupIntersectionObserverStub
} from "@mendix/widget-plugin-test-utils";
import { ComboboxContainerProps } from "../../typings/ComboboxProps";
import Combobox from "../Combobox";
import { comboboxTextDefaults } from "../core/system-texts.defaults";

// function helper to ease DOM changes in development
async function getToggleButton(component: RenderResult): Promise<Element> {
    return component.container.querySelector(".widget-combobox-down-arrow")!;
}
async function getInput(component: RenderResult): Promise<HTMLInputElement> {
    return (await component.findByRole("combobox")) as HTMLInputElement;
}
async function getVisibleValueNode(component: RenderResult): Promise<HTMLDivElement> {
    const custom = component.container.querySelector(".widget-combobox-placeholder-custom") as HTMLDivElement;
    const text = component.container.querySelector(".widget-combobox-placeholder-text") as HTMLDivElement;

    return custom ?? text;
}

describe("Combo box (Association)", () => {
    beforeAll(() => {
        setupIntersectionObserverStub();
    });
    let defaultProps: ComboboxContainerProps;
    let association: ReferenceValueBuilder;
    // setValue leaves the rendered value untouched; the client re-renders with a new one.
    function rerenderWithNewValue(component: RenderResult): void {
        defaultProps = { ...defaultProps, attributeAssociation: association.build() };
        component.rerender(<Combobox {...defaultProps} />);
    }
    beforeEach(() => {
        resetIdCounter();
        association = new ReferenceValueBuilder().withValue(obj("111"));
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
            selectAllButton: false,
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
    it("announces that no option is selected with the system text", async () => {
        defaultProps.attributeAssociation = new ReferenceValueBuilder().build();
        defaultProps.texts = mockTexts(comboboxTextDefaults, { a11yNoOptionSelected: "Geen opties geselecteerd." });
        const component = render(<Combobox {...defaultProps} />);
        fireEvent.click(await getToggleButton(component));

        await waitFor(() => {
            expect(document.getElementById("a11y-status-message")).toHaveTextContent(/^Geen opties geselecteerd\./);
        });
    });
    it.each([
        ["the default text", undefined, "obj_222 has been selected."],
        ["a translated text", "Optie {1} is geselecteerd.", "Optie obj_222 is geselecteerd."]
    ])("announces the selected option with %s", async (_, a11yOptionSelected, expected) => {
        if (a11yOptionSelected) {
            defaultProps.texts = mockTexts(comboboxTextDefaults, { a11yOptionSelected });
        }
        const component = render(<Combobox {...defaultProps} />);
        fireEvent.click(await getToggleButton(component));
        fireEvent.click(await component.findByText("obj_222"));
        rerenderWithNewValue(component);

        await waitFor(() => {
            expect(document.getElementById("a11y-status-message")).toHaveTextContent(expected);
        });
    });
    it("names the clear button in the new language after a re-render", async () => {
        const component = render(<Combobox {...defaultProps} />);
        expect(await component.findByRole("button", { name: "Clear selection" })).toBeInTheDocument();

        const texts = mockTexts(comboboxTextDefaults, { clearButtonAriaLabel: "Selectie wissen" });
        component.rerender(<Combobox {...defaultProps} texts={texts} />);

        expect(await component.findByRole("button", { name: "Selectie wissen" })).toBeInTheDocument();
        expect(component.queryByRole("button", { name: "Clear selection" })).not.toBeInTheDocument();
    });
    it("renders placeholder component in case of unavailable status", () => {
        defaultProps.attributeAssociation = new ReferenceValueBuilder().isUnavailable().build();
        const { container } = render(<Combobox {...defaultProps} />);
        expect(container.getElementsByClassName("widget-combobox-placeholder")).toHaveLength(1);
    });
    it("toggles combobox menu on: input TOGGLE BUTTON", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const toggleButton = await getToggleButton(component);
        await act(() => {
            fireEvent.click(toggleButton);
        });
        await waitFor(() => {
            expect(component.getAllByRole("option")).toHaveLength(4);
            fireEvent.click(toggleButton);
        });
        expect(component.queryAllByRole("option")).toHaveLength(0);
    });
    it("positions the open menu via floating-ui (applies floatingStyles to the menu)", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const toggleButton = await getToggleButton(component);
        await act(() => {
            fireEvent.click(toggleButton);
        });
        await waitFor(() => {
            expect(component.getAllByRole("option")).toHaveLength(4);
        });
        const menu = component.container.querySelector(".widget-combobox-menu") as HTMLElement;
        expect(menu.style.getPropertyValue("--this-is-mocked-from-unit-tests")).toEqual("true");
    });
    it("sets option to selected item", async () => {
        const component = render(<Combobox {...defaultProps} />);
        const value = await getVisibleValueNode(component);
        const toggleButton = await getToggleButton(component);
        fireEvent.click(toggleButton);
        const option1 = await component.findByText("obj_222");
        fireEvent.click(option1);
        rerenderWithNewValue(component);
        expect(value.textContent).toEqual("obj_222");
        expect(component.queryAllByRole("option")).toHaveLength(0);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith({ id: "obj_222" });
    });
    it("removes selected item", async () => {
        const component = render(<Combobox {...defaultProps} />);

        const toggleButton = await getToggleButton(component);
        fireEvent.click(toggleButton);

        const option1 = await component.findByText("obj_222");
        fireEvent.click(option1);

        rerenderWithNewValue(component);

        const value = await getVisibleValueNode(component);
        expect(value.textContent).toEqual("obj_222");
        expect(component.queryAllByRole("option")).toHaveLength(0);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith({ id: "obj_222" });

        const clearButton = await component.container.getElementsByClassName("widget-combobox-clear-button")[0];
        fireEvent.click(clearButton);

        rerenderWithNewValue(component);

        const labelText = await component.container.querySelector(
            ".widget-combobox-placeholder-text .widget-combobox-caption-text"
        );
        expect(labelText?.innerHTML).toEqual(defaultProps.emptyOptionText?.value);
        expect(defaultProps.attributeAssociation?.setValue).toHaveBeenLastCalledWith(undefined);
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
        // The state reducer in useComboboxBehavior decides what the typed text, the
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

        it("drops the typed text and the filter when the user leaves the widget", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            type(input, "222");
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(1);
            });

            fireEvent.blur(input);

            expect(component.queryAllByRole("option")).toHaveLength(0);
            expect(input.value).toBe("");
            fireEvent.click(input);
            await waitFor(() => {
                expect(component.getAllByRole("option")).toHaveLength(4);
            });
        });

        it("drops the typed text when the toggle button closes the menu", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            type(input, "222");

            fireEvent.click(await getToggleButton(component));

            expect(component.queryAllByRole("option")).toHaveLength(0);
            expect(input.value).toBe("");
        });

        it("keeps the option list free of the highlight class when an option is highlighted", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            fireEvent.keyDown(input, { key: "ArrowDown" });
            expect(highlighted(component)).toBe("obj_222");

            expect(component.getByRole("listbox")).not.toHaveClass("widget-combobox-menu-highlighted");
        });

        it("keeps the input empty after a keyboard selection and shows the caption next to it", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            fireEvent.keyDown(input, { key: "ArrowDown" });
            expect(highlighted(component)).toBe("obj_222");

            fireEvent.keyDown(input, { key: "Enter" });
            rerenderWithNewValue(component);

            expect(defaultProps.attributeAssociation?.setValue).toHaveBeenCalledWith({ id: "obj_222" });
            expect(component.queryAllByRole("option")).toHaveLength(0);
            expect(input.value).toBe("");
            expect((await getVisibleValueNode(component)).textContent).toBe("obj_222");
        });

        it("Escape closes the menu, drops the typed text and keeps the selection", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await open(component);
            type(input, "222");

            fireEvent.keyDown(input, { key: "Escape" });

            expect(component.queryAllByRole("option")).toHaveLength(0);
            expect(input.value).toBe("");
            expect((await getVisibleValueNode(component)).textContent).toBe("obj_111");
            expect(defaultProps.attributeAssociation?.setValue).not.toHaveBeenCalled();

            // downshift clears the selection on Escape over a closed menu; the reducer keeps it.
            fireEvent.keyDown(input, { key: "Escape" });
            expect(defaultProps.attributeAssociation?.setValue).not.toHaveBeenCalled();
        });

        it("focus keeps the menu closed", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await getInput(component);

            fireEvent.focus(input);

            expect(component.queryAllByRole("option")).toHaveLength(0);
        });

        it("Backspace in the empty input clears the selection when clearable", async () => {
            const component = render(<Combobox {...defaultProps} />);
            const input = await getInput(component);

            fireEvent.keyDown(input, { key: "Backspace" });

            expect(defaultProps.attributeAssociation?.setValue).toHaveBeenCalledWith(undefined);
        });

        it("Backspace in the empty input keeps the selection when not clearable", async () => {
            const component = render(<Combobox {...defaultProps} clearable={false} />);
            const input = await getInput(component);

            fireEvent.keyDown(input, { key: "Backspace" });

            expect(defaultProps.attributeAssociation?.setValue).not.toHaveBeenCalled();
        });
    });
});
