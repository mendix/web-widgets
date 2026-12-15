import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReactElement } from "react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { getGlobalSortContext, SortAPI } from "@mendix/widget-plugin-sorting/react/context";
import { SortStoreHost } from "@mendix/widget-plugin-sorting/stores/SortStoreHost";
import { attrId, dynamic, ListAttributeValueBuilder } from "@mendix/widget-plugin-test-utils";
import { AttributesType, DropdownSortContainerProps } from "../../../typings/DropdownSortProps";
import { DropdownSort } from "../../DropdownSort";
import { TextsService } from "../../services/Texts.service";
import { dropdownSortTextDefaults } from "../../system-texts.defaults";

jest.mock("../../services/Texts.service", () => {
    const actual = jest.requireActual("../../services/Texts.service");
    return { TextsService: jest.fn(gate => new actual.TextsService(gate)) };
});

const commonProps: DropdownSortContainerProps = {
    class: "filter-custom-class",
    tabIndex: 0,
    name: "test-key",
    attributes: [],
    texts: mockTexts(dropdownSortTextDefaults)
};

const createAPI = (observer: SortStoreHost): SortAPI => ({
    version: 1,
    host: observer
});

const mockAttributes = (): AttributesType[] => [
    {
        attribute: new ListAttributeValueBuilder().withId(attrId("1")).withType("String").withSortable(true).build(),
        caption: dynamic.available("Option 1")
    },
    {
        attribute: new ListAttributeValueBuilder().withId(attrId("2")).withType("Decimal").withSortable(true).build(),
        caption: dynamic.available("Option 2")
    }
];

function renderWithSortAPI(elt: ReactElement, api: SortAPI): ReturnType<typeof render> {
    const SortAPI = getGlobalSortContext();
    return render(<SortAPI.Provider value={api}>{elt}</SortAPI.Provider>);
}

describe("Dropdown Sort", () => {
    describe("with single instance", () => {
        beforeEach(() => {
            delete (global as any)["com.mendix.widgets.web.UUID"];
        });

        describe("with correct context", () => {
            let attributes: DropdownSortContainerProps["attributes"];
            let api: SortAPI;
            beforeEach(() => {
                const host = new SortStoreHost({
                    initSort: [[attrId("1"), "asc"]]
                });
                api = createAPI(host);
                attributes = mockAttributes();
            });
            it("loads correct values from attributes", () => {
                expect(attributes.length).toBe(2);
                const filter = renderWithSortAPI(<DropdownSort {...commonProps} attributes={attributes} />, api);
                fireEvent.click(filter.getByRole("textbox"));

                const items = filter.getAllByRole("menuitem");

                items.forEach((item, index) => {
                    if (index === 0) {
                        return;
                    }
                    expect(item.textContent).toBe(`Option ${index}`);
                });
            });

            it("renders correctly", () => {
                const { asFragment } = renderWithSortAPI(
                    <DropdownSort {...commonProps} attributes={attributes} />,
                    api
                );
                expect(asFragment()).toMatchSnapshot();
            });
        });

        describe("with system texts", () => {
            let attributes: DropdownSortContainerProps["attributes"];
            let api: SortAPI;
            beforeEach(() => {
                api = createAPI(new SortStoreHost());
                attributes = mockAttributes();
            });

            it("labels the controls and the empty option with the system texts", () => {
                const texts = mockTexts(dropdownSortTextDefaults, {
                    placeholder: "Kies een attribuut",
                    emptyOptionCaption: "Geen sortering",
                    screenReaderButtonCaption: "Sorteervolgorde",
                    screenReaderInputCaption: "Sorteren op"
                });
                renderWithSortAPI(<DropdownSort {...commonProps} attributes={attributes} texts={texts} />, api);

                const input = screen.getByRole("textbox", { name: "Sorteren op" });
                expect(input).toHaveAttribute("placeholder", "Kies een attribuut");
                expect(screen.getByRole("button", { name: "Sorteervolgorde" })).toBeInTheDocument();

                fireEvent.click(input);

                expect(screen.getAllByRole("menuitem").map(item => item.textContent)).toEqual([
                    "Geen sortering",
                    "Option 1",
                    "Option 2"
                ]);
            });

            it("leaves the placeholder blank and names the empty option by default", () => {
                renderWithSortAPI(<DropdownSort {...commonProps} attributes={attributes} />, api);

                const input = screen.getByRole("textbox", { name: "Sort by" });
                expect(input).toHaveAttribute("placeholder", "");

                fireEvent.click(input);

                expect(screen.getAllByRole("menuitem").map(item => item.textContent)).toEqual([
                    "Select an attribute",
                    "Option 1",
                    "Option 2"
                ]);
            });

            it("builds its texts once and follows the latest texts prop", () => {
                jest.mocked(TextsService).mockClear();
                const SortContext = getGlobalSortContext();
                const { rerender } = render(
                    <SortContext.Provider value={api}>
                        <DropdownSort {...commonProps} attributes={attributes} />
                    </SortContext.Provider>
                );

                rerender(
                    <SortContext.Provider value={api}>
                        <DropdownSort
                            {...commonProps}
                            attributes={attributes}
                            texts={mockTexts(dropdownSortTextDefaults, {
                                emptyOptionCaption: "Geen sortering",
                                screenReaderInputCaption: "Sorteren op"
                            })}
                        />
                    </SortContext.Provider>
                );

                expect(TextsService).toHaveBeenCalledTimes(1);
                fireEvent.click(screen.getByRole("textbox", { name: "Sorteren op" }));
                expect(screen.getAllByRole("menuitem")[0]).toHaveTextContent("Geen sortering");
            });
        });

        describe("with view state", () => {
            let attributes: DropdownSortContainerProps["attributes"];
            let api: SortAPI;
            beforeEach(() => {
                const host = new SortStoreHost({
                    initSort: [[attrId("1"), "asc"]]
                });
                api = createAPI(host);
                attributes = mockAttributes();
            });
            it("loads correct default option", () => {
                const filter = renderWithSortAPI(<DropdownSort {...commonProps} attributes={attributes} />, api);
                fireEvent.click(filter.getByRole("textbox"));

                expect(filter.getByRole("textbox").getAttribute("value")).toStrictEqual("Option 1");
            });
        });

        describe("with no context", () => {
            beforeAll(() => {
                (window as any)["com.mendix.widgets.web.sortable.sortContext"] = undefined;
            });

            it("renders error message", () => {
                jest.spyOn(console, "error").mockImplementation(() => {});
                const filter = render(<DropdownSort {...commonProps} />);
                expect(filter.container.querySelector(".alert")?.textContent).toBe(
                    "Error: widget is out of context. Please place the widget inside the Gallery header."
                );
            });
        });
    });

    describe("with multiple instances", () => {
        let attributes: DropdownSortContainerProps["attributes"];
        let api: SortAPI;
        beforeEach(() => {
            delete (global as any)["com.mendix.widgets.web.UUID"];
            const host = new SortStoreHost({
                initSort: [[attrId("1"), "asc"]]
            });
            api = createAPI(host);
            attributes = mockAttributes();
        });

        it("renders with a unique id", () => {
            const { asFragment: fragment1 } = renderWithSortAPI(
                <DropdownSort {...commonProps} attributes={attributes} />,
                api
            );
            const { asFragment: fragment2 } = renderWithSortAPI(
                <DropdownSort {...commonProps} attributes={attributes} />,
                api
            );

            expect(fragment1().querySelector("input")?.getAttribute("aria-controls")).not.toBe(
                fragment2().querySelector("input")?.getAttribute("aria-controls")
            );
        });
    });
});
