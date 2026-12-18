import { EnumFilterStore } from "@mendix/widget-plugin-dropdown-filter/stores/EnumFilterStore";
import { FilterAPI } from "@mendix/widget-plugin-filtering/context";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { dynamic, listAttribute } from "@mendix/widget-plugin-test-utils";
import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AssociationMetaData, AttributeMetaData } from "mendix";
import { createContext } from "react";
import { DatagridDropdownFilterContainerProps } from "../../typings/DatagridDropdownFilterProps";
import DatagridDropdownFilter from "../DatagridDropdownFilter";
import { dropdownFilterTextDefaults } from "../texts/system-texts.defaults";
import { TextsService } from "../texts/Texts.service";

jest.mock("../texts/Texts.service", () => {
    const actual = jest.requireActual("../texts/Texts.service");
    return {
        ...actual,
        TextsService: jest.fn(
            (...args: ConstructorParameters<typeof actual.TextsService>) => new actual.TextsService(...args)
        )
    };
});

const commonProps: DatagridDropdownFilterContainerProps = {
    class: "filter-custom-class",
    tabIndex: 0,
    name: "filter-test",
    attrChoice: "auto",
    baseType: "attr",
    attr: undefined as unknown as AttributeMetaData<string | boolean>,
    auto: false,
    filterOptions: [],
    refEntity: undefined as unknown as AssociationMetaData,
    fetchOptionsLazy: false,
    filterable: false,
    multiSelect: false,
    clearable: false,
    texts: mockTexts(dropdownFilterTextDefaults, { ariaLabel: "AriaLabel" }),
    selectedItemsStyle: "text",
    selectionMethod: "checkbox",
    refCaptionSource: "attr"
};

describe("Dropdown Filter", () => {
    describe("with single instance", () => {
        describe("with single attribute", () => {
            beforeEach(() => {
                const attribute = listAttribute<string>(() => "a");
                attribute.type = "Enum";
                attribute.universe = ["a", "b", "c"];

                const filterAPI: FilterAPI = {
                    version: 3,
                    parentChannelName: "datagrid/1",
                    provider: {
                        hasError: false,
                        value: { type: "direct", store: new EnumFilterStore([attribute], null) }
                    },
                    filterObserver: {} as ObservableFilterHost
                };
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = createContext<FilterAPI | null>(
                    filterAPI
                );
            });

            it("renders correctly", async () => {
                const { asFragment, getByRole } = render(<DatagridDropdownFilter {...commonProps} />);
                await waitFor(() => getByRole("combobox"));
                expect(asFragment()).toMatchSnapshot();
            });

            describe("system texts", () => {
                const dutchTexts = mockTexts(dropdownFilterTextDefaults, {
                    ariaLabel: "Statusfilter",
                    emptyOptionCaption: "Niets",
                    emptySelectionCaption: "Selecteer",
                    filterInputPlaceholderCaption: "Zoeken",
                    clearSelectionButtonLabel: "Selectie wissen",
                    showOptionsButtonLabel: "Opties weergeven",
                    currentFilterValuesLabel: "Huidige filterwaarden:"
                });

                it("labels the select and shows the empty selection and empty option captions", async () => {
                    const user = userEvent.setup();
                    render(<DatagridDropdownFilter {...commonProps} texts={dutchTexts} />);

                    const select = await screen.findByRole("combobox", { name: "Statusfilter" });
                    expect(select).toHaveTextContent("Selecteer");

                    await user.click(select);
                    expect(screen.getByRole("listbox", { name: "Statusfilter" })).toBeInTheDocument();
                    expect(screen.getByRole("option", { name: "Niets" })).toBeInTheDocument();
                });

                it("names the select and its options list 'filter' by default", async () => {
                    const user = userEvent.setup();
                    render(<DatagridDropdownFilter {...commonProps} texts={mockTexts(dropdownFilterTextDefaults)} />);

                    const select = await screen.findByRole("combobox", { name: "filter" });
                    await user.click(select);
                    expect(screen.getByRole("listbox", { name: "filter" })).toBeInTheDocument();
                });

                it("labels the clear button of the select", async () => {
                    const user = userEvent.setup();
                    render(<DatagridDropdownFilter {...commonProps} clearable texts={dutchTexts} />);

                    expect(screen.queryByRole("button", { name: "Selectie wissen" })).not.toBeInTheDocument();
                    await user.click(await screen.findByRole("combobox", { name: "Statusfilter" }));
                    await user.click(screen.getByRole("option", { name: "a" }));

                    expect(screen.getByRole("button", { name: "Selectie wissen" })).toBeInTheDocument();
                });

                it("labels the input and toggle button of the filterable filter and shows the placeholder", async () => {
                    const user = userEvent.setup();
                    render(<DatagridDropdownFilter {...commonProps} filterable texts={dutchTexts} />);

                    const input = await screen.findByRole("combobox", { name: "Statusfilter" });
                    expect(input).toHaveAttribute("placeholder", "Selecteer");

                    await user.click(screen.getByRole("button", { name: "Opties weergeven" }));
                    expect(input).toHaveAttribute("placeholder", "Zoeken");

                    await user.click(screen.getByRole("option", { name: "a" }));
                    expect(screen.getByRole("button", { name: "Selectie wissen" })).toBeInTheDocument();
                });

                it("shows the texts of the new language after a re-render", async () => {
                    const { rerender } = render(<DatagridDropdownFilter {...commonProps} texts={dutchTexts} />);
                    expect(await screen.findByRole("combobox", { name: "Statusfilter" })).toHaveTextContent(
                        "Selecteer"
                    );

                    const englishTexts = mockTexts(dropdownFilterTextDefaults, { ariaLabel: "Status filter" });
                    rerender(<DatagridDropdownFilter {...commonProps} texts={englishTexts} />);

                    const select = await screen.findByRole("combobox", { name: "Status filter" });
                    expect(select).toHaveTextContent("Select");
                });

                it("builds the texts service once per widget instance", async () => {
                    jest.mocked(TextsService).mockClear();
                    const { rerender } = render(<DatagridDropdownFilter {...commonProps} texts={dutchTexts} />);
                    await screen.findByRole("combobox", { name: "Statusfilter" });

                    rerender(<DatagridDropdownFilter {...commonProps} texts={dutchTexts} />);
                    rerender(<DatagridDropdownFilter {...commonProps} clearable texts={dutchTexts} />);

                    expect(TextsService).toHaveBeenCalledTimes(1);
                });

                it("describes the selected values of the multiselect filter", async () => {
                    const user = userEvent.setup();
                    render(<DatagridDropdownFilter {...commonProps} filterable multiSelect texts={dutchTexts} />);

                    const input = await screen.findByRole("combobox", { name: "Statusfilter" });
                    await user.click(screen.getByRole("button", { name: "Opties weergeven" }));
                    await user.click(screen.getByRole("option", { name: "a" }));

                    expect(input).toHaveAccessibleDescription(expect.stringContaining("Huidige filterwaarden:"));
                });
            });

            describe("with a default value that is not among the options", () => {
                const defaultValue = dynamic.available("d");

                it("shows in the input that the selected value is not applied", async () => {
                    render(<DatagridDropdownFilter {...commonProps} filterable defaultValue={defaultValue} />);

                    const input = await screen.findByRole("combobox", { name: "AriaLabel" });
                    expect(input).toHaveValue("1 item selected (but not applied)");
                });

                it("puts the number of selected values where the translation places it", async () => {
                    const texts = mockTexts(dropdownFilterTextDefaults, {
                        ariaLabel: "Statusfilter",
                        selectionNotAppliedCaption: "Niet toegepast: {1} geselecteerd item"
                    });
                    render(
                        <DatagridDropdownFilter {...commonProps} filterable defaultValue={defaultValue} texts={texts} />
                    );

                    const input = await screen.findByRole("combobox", { name: "Statusfilter" });
                    expect(input).toHaveValue("Niet toegepast: 1 geselecteerd item");
                });

                it("shows the caption of a default value that is among the options", async () => {
                    render(
                        <DatagridDropdownFilter {...commonProps} filterable defaultValue={dynamic.available("b")} />
                    );

                    const input = await screen.findByRole("combobox", { name: "AriaLabel" });
                    expect(input).toHaveValue("b");
                });
            });

            afterAll(() => {
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            });
        });
    });
});
