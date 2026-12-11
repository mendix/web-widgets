import "@testing-library/jest-dom";
jest.mock("../hooks/useFloatingMenu");
import { fireEvent, render, RenderResult, within } from "@testing-library/react";
import { resetIdCounter } from "downshift";
import {
    EditableValueBuilder,
    listWidget,
    ReferenceSetValueBuilder,
    ReferenceValueBuilder,
    setupIntersectionObserverStub
} from "@mendix/widget-plugin-test-utils";
import { ComboboxContainerProps } from "../../typings/ComboboxProps";
import Combobox from "../Combobox";
import {
    associationMultiProps,
    associationSingleProps,
    captions,
    itemA,
    itemB,
    staticEntry,
    staticProps
} from "../helpers/__tests__/fixtures";

type ContentType = ComboboxContainerProps["optionsSourceAssociationCustomContentType"];

const customContent = listWidget(i => <b>{`custom ${captions[i.id]}`}</b>);

function open(component: RenderResult): void {
    fireEvent.click(component.getByRole("combobox"));
}

function optionTexts(component: RenderResult): string[] {
    return component.getAllByRole("option").map(option => option.textContent ?? "");
}

/** The area next to the input that shows the selection while nothing is typed. */
function inputArea(component: RenderResult): HTMLElement {
    return component.container.querySelector<HTMLElement>("[class^='widget-combobox-placeholder-']")!;
}

function association(type: ContentType, overrides: Partial<ComboboxContainerProps> = {}): ComboboxContainerProps {
    return associationSingleProps({
        optionsSourceAssociationCustomContentType: type,
        optionsSourceAssociationCustomContent: type === "no" ? undefined : customContent,
        ...overrides
    });
}

describe("Combo box custom content", () => {
    beforeAll(() => setupIntersectionObserverStub());
    beforeEach(() => resetIdCounter());

    describe("single selection", () => {
        it("shows captions everywhere without custom content", () => {
            const component = render(<Combobox {...association("no")} />);
            open(component);

            expect(inputArea(component)).toHaveTextContent("Apple");
            expect(optionTexts(component)).toEqual(["Apple", "Banana", "Cherry", "Date"]);
            expect(component.container.querySelector(".widget-combobox-caption-custom")).toBeNull();
        });

        it("shows custom content in the options and the input area for 'yes'", () => {
            const component = render(<Combobox {...association("yes")} />);
            open(component);

            expect(inputArea(component)).toHaveTextContent("custom Apple");
            expect(inputArea(component)).toHaveClass("widget-combobox-placeholder-custom");
            expect(optionTexts(component)).toEqual(["custom Apple", "custom Banana", "custom Cherry", "custom Date"]);
        });

        it("shows custom content in the options and the caption in the input area for 'listItem'", () => {
            const component = render(<Combobox {...association("listItem")} />);
            open(component);

            expect(inputArea(component)).toHaveTextContent("Apple");
            expect(within(inputArea(component)).queryByText("custom Apple")).toBeNull();
            expect(optionTexts(component)).toEqual(["custom Apple", "custom Banana", "custom Cherry", "custom Date"]);
        });

        it("shows the empty option text in the input area when nothing is selected", () => {
            const component = render(
                <Combobox {...association("yes", { attributeAssociation: new ReferenceValueBuilder().build() })} />
            );

            expect(inputArea(component)).toHaveTextContent("Select...");
            expect(inputArea(component).querySelector(".widget-combobox-caption-custom")).toBeNull();
        });

        it("shows a static entry's custom content", () => {
            const attribute = new EditableValueBuilder<string>().withValue("two").build();
            const props = staticProps(attribute, {
                staticDataSourceCustomContentType: "yes",
                optionsSourceStaticDataSource: [
                    staticEntry("one", "One", <i>custom One</i>),
                    staticEntry("two", "Two", <i>custom Two</i>)
                ]
            });
            const component = render(<Combobox {...props} />);
            open(component);

            expect(inputArea(component)).toHaveTextContent("custom Two");
            expect(optionTexts(component)).toEqual(["custom One", "custom Two"]);
        });
    });

    describe("multi selection", () => {
        function multi(type: ContentType): ComboboxContainerProps {
            return associationMultiProps({
                attr: new ReferenceSetValueBuilder().withValue([itemA, itemB]).build(),
                selectedItemsStyle: "boxes",
                optionsSourceAssociationCustomContentType: type,
                optionsSourceAssociationCustomContent: customContent
            });
        }

        function chipTexts(component: RenderResult): string[] {
            return Array.from(component.container.querySelectorAll(".widget-combobox-selected-item")).map(
                chip => chip.textContent ?? ""
            );
        }

        it("shows custom content in the chips and the options for 'yes'", () => {
            const component = render(<Combobox {...multi("yes")} />);
            open(component);

            expect(chipTexts(component)).toEqual(["custom Apple", "custom Banana"]);
            expect(optionTexts(component)).toEqual(["custom Apple", "custom Banana", "custom Cherry", "custom Date"]);
        });

        it("shows captions in the chips and custom content in the options for 'listItem'", () => {
            const component = render(<Combobox {...multi("listItem")} />);
            open(component);

            expect(chipTexts(component)).toEqual(["Apple", "Banana"]);
            expect(optionTexts(component)).toEqual(["custom Apple", "custom Banana", "custom Cherry", "custom Date"]);
        });

        it("joins the selected captions in the text style", () => {
            const props = associationMultiProps({
                attr: new ReferenceSetValueBuilder().withValue([itemA, itemB]).build(),
                selectedItemsStyle: "text"
            });
            const component = render(<Combobox {...props} />);

            expect(inputArea(component)).toHaveTextContent("Apple, Banana");
        });

        it("shows the empty option text when nothing is selected", () => {
            const props = associationMultiProps({ attr: new ReferenceSetValueBuilder().withValue([]).build() });
            const component = render(<Combobox {...props} />);

            expect(inputArea(component)).toHaveTextContent("Select...");
        });
    });
});
