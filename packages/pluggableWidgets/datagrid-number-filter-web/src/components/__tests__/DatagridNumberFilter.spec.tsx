import "@testing-library/jest-dom";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Big } from "big.js";
import { resetIdCounter } from "downshift";
import { AttributeMetaData } from "mendix";
import { createContext } from "react";
import { requirePlugin } from "@mendix/widget-plugin-external-events/plugin";
import { FilterAPI } from "@mendix/widget-plugin-filtering/context";
import { NumberInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/NumberInputFilterStore";
import { ObservableFilterHost } from "@mendix/widget-plugin-filtering/typings/ObservableFilterHost";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    actionValue,
    dynamic,
    EditableValueBuilder,
    ListAttributeValueBuilder
} from "@mendix/widget-plugin-test-utils";
import { DatagridNumberFilterContainerProps } from "../../../typings/DatagridNumberFilterProps";
import DatagridNumberFilter from "../../DatagridNumberFilter";
import { TextsService } from "../../services/Texts.service";
import { numberFilterTextDefaults } from "../../system-texts.defaults";

jest.mock("../../services/Texts.service", () => {
    const actual = jest.requireActual("../../services/Texts.service");
    return { TextsService: jest.fn(gate => new actual.TextsService(gate)) };
});

const commonProps: DatagridNumberFilterContainerProps = {
    class: "filter-custom-class",
    tabIndex: 0,
    name: "filter-test",
    defaultFilter: "equal" as const,
    adjustable: true,
    delay: 1000,
    attrChoice: "auto",
    attributes: [],
    texts: mockTexts(numberFilterTextDefaults)
};

jest.useFakeTimers();

beforeEach(() => {
    jest.spyOn(console, "warn").mockImplementation(() => {
        // noop
    });
    resetIdCounter();
});

afterEach(() => (console.warn as jest.Mock).mockRestore());

const CHANNEL_NAME = "datagrid/1";

const setContext = (store: NumberInputFilterStore): void => {
    const filterAPI: FilterAPI = {
        version: 3,
        parentChannelName: CHANNEL_NAME,
        provider: {
            hasError: false,
            value: { type: "direct", store }
        },
        filterObserver: {} as ObservableFilterHost
    };
    (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = createContext<FilterAPI>(filterAPI);
};

describe("Number Filter", () => {
    describe("with single instance", () => {
        afterEach(() => {
            delete (global as any)["com.mendix.widgets.web.UUID"];
        });

        describe("with single attribute", () => {
            beforeEach(() => {
                const attr = new ListAttributeValueBuilder()
                    .withType("Long")
                    .withFormatter(
                        value => (value ? value.toString() : ""),
                        (value: string) => ({ valid: true, value })
                    )
                    .withFilterable(true)
                    .build();

                setContext(new NumberInputFilterStore([attr as unknown as AttributeMetaData<Big>], null));
            });

            it("renders correctly", () => {
                const { asFragment } = render(<DatagridNumberFilter {...commonProps} />);

                expect(asFragment()).toMatchSnapshot();
            });

            it("builds its texts once and follows the latest texts prop", () => {
                jest.mocked(TextsService).mockClear();
                const { rerender } = render(<DatagridNumberFilter {...commonProps} />);

                rerender(
                    <DatagridNumberFilter
                        {...commonProps}
                        texts={mockTexts(numberFilterTextDefaults, { screenReaderInputCaption: "Zoeken" })}
                    />
                );

                expect(TextsService).toHaveBeenCalledTimes(1);
                expect(screen.getByRole("textbox", { name: "Zoeken" })).toBeInTheDocument();
            });

            it("labels the controls with the system texts", async () => {
                const texts = mockTexts(numberFilterTextDefaults, {
                    screenReaderButtonCaption: "Filtertype selecteren",
                    screenReaderInputCaption: "Zoeken",
                    filterTypeEqual: "Gelijk aan",
                    filterTypeSmallerThan: "Kleiner dan"
                });
                render(<DatagridNumberFilter {...commonProps} texts={texts} />);
                const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

                expect(screen.getByRole("textbox", { name: "Zoeken" })).toBeInTheDocument();

                await user.click(screen.getByRole("combobox", { name: "Gelijk aan" }));

                expect(screen.getByRole("listbox", { name: "Filtertype selecteren" })).toBeInTheDocument();
                expect(screen.getByRole("option", { name: "Kleiner dan" })).toBeInTheDocument();
            });

            it("triggers attribute and onchange action on change filter value", async () => {
                const action = actionValue();
                const attribute = new EditableValueBuilder<Big>().build();
                render(<DatagridNumberFilter {...commonProps} onChange={action} valueAttribute={attribute} />);

                const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

                await act(async () => {
                    await user.type(screen.getByRole("textbox"), "10");
                    jest.runAllTimers();
                });

                expect(action.execute).toHaveBeenCalledTimes(1);
                expect(attribute.setValue).toHaveBeenCalledWith(new Big("10"));
            });

            it("clears value when external reset all event is triggered without a default value", async () => {
                const attribute = new EditableValueBuilder<Big>().build();
                const { getByRole } = render(<DatagridNumberFilter {...commonProps} valueAttribute={attribute} />);

                // First set a value
                const input = getByRole("textbox");
                expect(input).toHaveValue("");

                const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
                await act(async () => {
                    await user.type(input, "42");
                    jest.runAllTimers();
                });

                expect(attribute.setValue).toHaveBeenLastCalledWith(Big(42));

                // Trigger reset event
                const plugin = requirePlugin();
                act(() => {
                    plugin.emit(CHANNEL_NAME, "reset.value", false);
                });

                expect(input).toHaveValue("");
                expect(attribute.setValue).toHaveBeenLastCalledWith(undefined);
            });

            describe("with defaultValue", () => {
                it("initializes with defaultValue", () => {
                    render(<DatagridNumberFilter {...commonProps} defaultValue={dynamic.available(new Big(100))} />);
                    expect(screen.getByRole("textbox")).toHaveValue("100");
                });

                it("do not sync value and defaultValue when defaultValue changes from undefined to number", () => {
                    const { rerender } = render(<DatagridNumberFilter {...commonProps} defaultValue={undefined} />);
                    expect(screen.getByRole("textbox")).toHaveValue("");
                    rerender(<DatagridNumberFilter {...commonProps} defaultValue={dynamic.available(new Big(100))} />);
                    expect(screen.getByRole("textbox")).toHaveValue("");
                });

                it("do not sync value and defaultValue when defaultValue changes from number to undefined", async () => {
                    const { rerender } = render(
                        <DatagridNumberFilter {...commonProps} defaultValue={dynamic.available(new Big(100))} />
                    );
                    expect(screen.getByRole("textbox")).toHaveValue("100");
                    rerender(<DatagridNumberFilter {...commonProps} defaultValue={undefined} />);
                    await waitFor(() => {
                        expect(screen.getByRole("textbox")).toHaveValue("100");
                    });
                });

                it("clears value when external reset all event is triggered", async () => {
                    const attribute = new EditableValueBuilder<Big>().build();
                    const value = dynamic.available(Big(123));
                    const { getByRole } = render(
                        <DatagridNumberFilter {...commonProps} valueAttribute={attribute} defaultValue={value} />
                    );

                    const input = getByRole("textbox");
                    expect(input).toHaveValue("123");

                    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

                    await act(async () => {
                        await user.clear(input);
                        await user.type(input, "42");
                        jest.runAllTimers();
                    });

                    expect(attribute.setValue).toHaveBeenLastCalledWith(Big(42));

                    // Trigger reset event
                    const plugin = requirePlugin();
                    act(() => {
                        plugin.emit(CHANNEL_NAME, "reset.value", true);
                    });

                    expect(input).toHaveValue("123");
                    expect(attribute.setValue).toHaveBeenLastCalledWith(Big(123));
                });
            });

            afterAll(() => {
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            });
        });

        describe("with multiple attributes", () => {
            beforeEach(() => {
                const attrs = [
                    new ListAttributeValueBuilder()
                        .withId("attribute1")
                        .withType("Long")
                        .withFormatter(
                            value => value,
                            () => {
                                // noop
                            }
                        )
                        .withFilterable(true)
                        .build(),

                    new ListAttributeValueBuilder()
                        .withId("attribute2")
                        .withType("Decimal")
                        .withFormatter(
                            value => value,
                            () => {
                                // noop
                            }
                        )
                        .withFilterable(true)
                        .build()
                ] as unknown as Array<AttributeMetaData<Big>>;

                setContext(new NumberInputFilterStore(attrs, null));
            });

            it("renders correctly", () => {
                const { asFragment } = render(<DatagridNumberFilter {...commonProps} />);

                expect(asFragment()).toMatchSnapshot();
            });

            it("clears value when external reset all event is triggered without a default value", async () => {
                const attribute = new EditableValueBuilder<Big>().build();
                const { getByRole } = render(<DatagridNumberFilter {...commonProps} valueAttribute={attribute} />);

                const input = getByRole("textbox");
                expect(input).toHaveValue("");

                const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

                await act(async () => {
                    await user.type(input, "42");
                    jest.runAllTimers();
                });

                expect(attribute.setValue).toHaveBeenLastCalledWith(Big(42));

                const plugin = requirePlugin();
                act(() => {
                    plugin.emit(CHANNEL_NAME, "reset.value", false);
                });

                expect(input).toHaveValue("");
                expect(attribute.setValue).toHaveBeenLastCalledWith(undefined);
            });

            it("set value when external set value event is triggered", async () => {
                const attribute = new EditableValueBuilder<Big>().build();
                const { getByRole } = render(<DatagridNumberFilter {...commonProps} valueAttribute={attribute} />);

                const input = getByRole("textbox");
                expect(input).toHaveValue("");

                const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

                await act(async () => {
                    await user.type(input, "42");
                    jest.runAllTimers();
                });

                expect(attribute.setValue).toHaveBeenLastCalledWith(Big(42));

                const plugin = requirePlugin();
                act(() => {
                    plugin.emit("filter-test", "set.value", false, {
                        numberValue: Big(100)
                    });
                });

                expect(input).toHaveValue("100");
                expect(attribute.setValue).toHaveBeenLastCalledWith(Big(100));
            });

            afterAll(() => {
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            });
        });

        describe("with no context", () => {
            beforeAll(() => {
                (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            });

            it("renders error message", () => {
                const { asFragment } = render(<DatagridNumberFilter {...commonProps} />);

                expect(asFragment()).toMatchSnapshot();
            });
        });
    });

    describe("with multiple instances", () => {
        beforeEach(() => {
            const attr = new ListAttributeValueBuilder()
                .withType("Long")
                .withFormatter(
                    value => value,
                    () => {
                        // noop
                    }
                )
                .withFilterable(true)
                .build() as unknown as AttributeMetaData<Big>;

            setContext(new NumberInputFilterStore([attr], null));
        });

        it("renders with a unique id", () => {
            const { asFragment: fragment1 } = render(<DatagridNumberFilter {...commonProps} />);
            const { asFragment: fragment2 } = render(<DatagridNumberFilter {...commonProps} />);

            expect(fragment1().querySelector("button")?.getAttribute("aria-controls")).not.toBe(
                fragment2().querySelector("button")?.getAttribute("aria-controls")
            );
        });

        afterAll(() => {
            (window as any)["com.mendix.widgets.web.filterable.filterContext.v2"] = undefined;
            delete (global as any)["com.mendix.widgets.web.UUID"];
        });
    });
});
