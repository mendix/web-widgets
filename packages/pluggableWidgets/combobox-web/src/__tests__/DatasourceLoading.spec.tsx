import "@testing-library/jest-dom";
jest.mock("../hooks/useFloatingMenu");
import { act, fireEvent, render, RenderResult } from "@testing-library/react";
import { Big } from "big.js";
import { resetIdCounter } from "downshift";
import { ListValue } from "mendix";
import {
    EditableValueBuilder,
    list,
    listAttribute,
    ListValueBuilder,
    ListValueServer,
    SelectionSingleValueBuilder,
    setupIntersectionObserverStub
} from "@mendix/widget-plugin-test-utils";
import { ComboboxContainerProps } from "../../typings/ComboboxProps";
import Combobox from "../Combobox";
import {
    allItems,
    associationMultiProps,
    associationSingleProps,
    captionAttribute,
    captions,
    captionExpression,
    databaseSingleProps,
    valueAttribute
} from "../helpers/__tests__/fixtures";

function boundTo(
    value: string | undefined,
    { readOnly = false } = {}
): ComboboxContainerProps["databaseAttributeString"] {
    const builder = new EditableValueBuilder<string>().withValue(value);
    if (readOnly) {
        builder.isReadOnly();
    }
    return builder.build() as ComboboxContainerProps["databaseAttributeString"];
}

function currentFilter(ds: ListValue): ListValue["filter"] | "never set" {
    const calls = (ds.setFilter as jest.Mock).mock.calls;
    return calls.length === 0 ? "never set" : calls[calls.length - 1][0];
}

// The datasource behind the lazy-loading cases; filters read the caption and value attributes.
function server(): ListValueServer {
    return new ListValueServer(allItems, { attributes: [captionAttribute(), valueAttribute()], limit: 0 });
}

function settle(component: RenderResult, props: () => ComboboxContainerProps): void {
    for (let round = 0; round < 5; round++) {
        act(() => jest.runAllTimers());
        component.rerender(<Combobox {...props()} />);
    }
}

function input(component: RenderResult): HTMLInputElement {
    return component.getByRole("combobox") as HTMLInputElement;
}

function shownCaption(component: RenderResult): string | null {
    return component.container.querySelector(".widget-combobox-placeholder-text")?.textContent ?? null;
}

describe("Combo box datasource loading", () => {
    beforeAll(() => setupIntersectionObserverStub());
    beforeEach(() => resetIdCounter());

    describe("database, single selection", () => {
        it("shows the placeholder, not the bound value, while the datasource loads for the first time", () => {
            const component = render(
                <Combobox {...databaseSingleProps({ ds: list.loading(), databaseAttributeString: boundTo("v_a") })} />
            );

            expect(component.container.querySelector(".widget-combobox-placeholder")).toBeInTheDocument();
            expect(component.queryByRole("combobox")).not.toBeInTheDocument();
        });

        it("shows the caption of the bound value once the first load ends", () => {
            const component = render(
                <Combobox {...databaseSingleProps({ ds: list.loading(), databaseAttributeString: boundTo("v_a") })} />
            );

            component.rerender(
                <Combobox {...databaseSingleProps({ ds: list(allItems), databaseAttributeString: boundTo("v_a") })} />
            );

            expect(component.container.querySelector(".widget-combobox-placeholder")).not.toBeInTheDocument();
            expect(shownCaption(component)).toBe("Apple");
        });

        it("keeps the caption and the loaded options while the datasource reloads", () => {
            const loaded = databaseSingleProps({ ds: list(allItems), databaseAttributeString: boundTo("v_a") });
            const component = render(<Combobox {...loaded} />);

            component.rerender(
                <Combobox {...databaseSingleProps({ ds: list.loading(), databaseAttributeString: boundTo("v_a") })} />
            );

            expect(shownCaption(component)).toBe("Apple");
            fireEvent.click(input(component));
            expect(component.getAllByRole("option").map(option => option.textContent)).toEqual([
                "Apple",
                "Banana",
                "Cherry",
                "Date"
            ]);
        });
    });

    describe("database, single selection with lazy loading", () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        it("shows the looked-up bound value, then the full page when the menu opens", () => {
            const ds = server();
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({ ds: ds.view(), lazyLoading: true, databaseAttributeString: boundTo("v_a") });
            const component = render(<Combobox {...props()} />);
            settle(component, props);

            expect(shownCaption(component)).toBe("Apple");

            fireEvent.click(input(component));
            settle(component, props);

            expect(component.getAllByRole("option").map(option => option.textContent)).toEqual([
                "Apple",
                "Banana",
                "Cherry",
                "Date"
            ]);
        });
    });

    describe("database, single selection with a bound value and lazy loading", () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        it("keeps a search whose results leave out the selected option", () => {
            const ds = server();
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({ ds: ds.view(), lazyLoading: true, databaseAttributeString: boundTo("v_a") });
            const component = render(<Combobox {...props()} />);
            settle(component, props);
            fireEvent.click(input(component));
            settle(component, props);

            fireEvent.change(input(component), { target: { value: "Ban" } });
            settle(component, props);

            expect(input(component).value).toBe("Ban");
            expect(component.getAllByRole("option").map(option => option.textContent)).toEqual(["Banana"]);
        });

        it("keeps the caption, not the raw value, when the combo box turns read-only", () => {
            const ds = server();
            let readOnly = false;
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({
                    ds: ds.view(),
                    lazyLoading: true,
                    databaseAttributeString: boundTo("v_a", { readOnly })
                });
            const component = render(<Combobox {...props()} />);
            settle(component, props);
            fireEvent.click(input(component));
            settle(component, props);
            fireEvent.keyDown(input(component), { key: "Escape" });
            settle(component, props);

            readOnly = true;
            settle(component, props);
            component.rerender(<Combobox {...props()} />);

            expect(ds.limit).toBe(0);
            expect(component.queryAllByRole("option")).toHaveLength(0);
            expect(shownCaption(component)).toBe("Apple");
        });

        it("loads the options again when it turns editable after being read-only", () => {
            const ds = server();
            let readOnly = false;
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({
                    ds: ds.view(),
                    lazyLoading: true,
                    databaseAttributeString: boundTo(undefined, { readOnly })
                });
            const component = render(<Combobox {...props()} />);
            settle(component, props);
            fireEvent.click(input(component));
            settle(component, props);
            fireEvent.keyDown(input(component), { key: "Escape" });
            settle(component, props);
            readOnly = true;
            settle(component, props);

            readOnly = false;
            settle(component, props);
            fireEvent.click(input(component));
            settle(component, props);

            expect(component.getAllByRole("option").map(option => option.textContent)).toEqual([
                "Apple",
                "Banana",
                "Cherry",
                "Date"
            ]);
        });
    });

    describe.each([
        ["with lazy loading", true],
        ["without lazy loading", false]
    ])("database, single selection, read-only, %s", (_name, lazyLoading) => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        function setup(initial: { value: string; readOnly: boolean }): {
            component: RenderResult;
            ds: ListValueServer;
            update(next: Partial<typeof initial>): void;
        } {
            const ds = server();
            const state = { ...initial };
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({
                    ds: ds.view(),
                    lazyLoading,
                    databaseAttributeString: boundTo(state.value, { readOnly: state.readOnly })
                });
            const component = render(<Combobox {...props()} />);
            settle(component, props);
            return {
                component,
                ds,
                update(next) {
                    Object.assign(state, next);
                    settle(component, props);
                }
            };
        }

        it("shows the caption when it is read-only from the start, and loads only that item", () => {
            const { component, ds } = setup({ value: "v_b", readOnly: true });

            expect(shownCaption(component)).toBe("Banana");
            expect(ds.view().items).toHaveLength(1);
        });

        it("shows the caption of a value set while it is read-only", () => {
            const { component, update } = setup({ value: "v_a", readOnly: true });

            update({ value: "v_c" });

            expect(shownCaption(component)).toBe("Cherry");
        });

        it("shows the caption of a value set as it turns read-only during a search", () => {
            const { component, update } = setup({ value: "v_a", readOnly: false });
            fireEvent.click(input(component));
            update({});
            fireEvent.change(input(component), { target: { value: "App" } });
            update({});

            update({ value: "v_c", readOnly: true });
            fireEvent.blur(input(component));
            update({});

            expect(shownCaption(component)).toBe("Cherry");
        });

        it("initializes the datasource selection only once it is editable", () => {
            const selection = new SelectionSingleValueBuilder();
            const ds = server();
            let readOnly = true;
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({
                    ds: ds.view(),
                    lazyLoading,
                    selection: selection.build(),
                    databaseAttributeString: boundTo("v_b", { readOnly })
                });
            const component = render(<Combobox {...props()} />);
            settle(component, props);
            expect(shownCaption(component)).toBe("Banana");
            expect(selection.build().selection).toBeUndefined();

            readOnly = false;
            settle(component, props);
            expect(selection.build().selection).toBe(allItems[1]);
        });

        it("offers every option once it turns editable", () => {
            const { component, update } = setup({ value: "v_b", readOnly: true });

            update({ readOnly: false });
            expect(shownCaption(component)).toBe("Banana");
            fireEvent.click(input(component));
            update({});

            expect(component.getAllByRole("option").map(option => option.textContent)).toEqual([
                "Apple",
                "Banana",
                "Cherry",
                "Date"
            ]);
        });

        it("finds the item with the exact value when an earlier item's value contains it", () => {
            const values: Record<string, string> = { obj_a: "v_bb", obj_b: "v_b", obj_c: "v_c", obj_d: "v_d" };
            const valueAttributeWithOverlap = listAttribute<string>(item => values[item.id]);
            const ds = new ListValueServer(allItems, {
                attributes: [captionAttribute(), valueAttributeWithOverlap],
                limit: 0
            });
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({
                    ds: ds.view(),
                    lazyLoading,
                    optionsSourceDatabaseValueAttribute:
                        valueAttributeWithOverlap as ComboboxContainerProps["optionsSourceDatabaseValueAttribute"],
                    databaseAttributeString: boundTo("v_b", { readOnly: true })
                });
            const component = render(<Combobox {...props()} />);
            settle(component, props);

            expect(shownCaption(component)).toBe("Banana");
        });

        it.each([
            ["an item has the value", "v_c"],
            ["no item has the value", "unknown"]
        ])("does not keep reloading the datasource when %s", (_case, value) => {
            const ds = server();
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({
                    ds: ds.view(),
                    lazyLoading,
                    databaseAttributeString: boundTo(value, { readOnly: true })
                });
            const component = render(<Combobox {...props()} />);
            // Each reload arrives well within the filter's debounce, as with a fast server.
            const reload = (): void => {
                act(() => jest.advanceTimersByTime(5));
                component.rerender(<Combobox {...props()} />);
            };
            for (let round = 0; round < 5; round++) {
                reload();
            }

            const loaded = ds.view();
            reload();
            reload();

            expect(ds.view()).toBe(loaded);
        });

        it("looks up a number without handing over the attribute's own value", () => {
            const numbers = listAttribute<Big>(item => new Big(allItems.indexOf(item)));
            numbers.type = "Integer";
            const value = new Big(2);
            const ds = new ListValueServer(allItems, { attributes: [captionAttribute(), numbers], limit: 0 });
            const freezeFilter = (view: ListValue): ListValue => {
                const setFilter = view.setFilter;
                return {
                    ...view,
                    setFilter: filter => {
                        Object.freeze((filter as unknown as { arg2?: { value: unknown } })?.arg2?.value);
                        setFilter(filter);
                    }
                };
            };
            const props = (): ComboboxContainerProps =>
                databaseSingleProps({
                    ds: freezeFilter(ds.view()),
                    lazyLoading,
                    optionsSourceDatabaseValueAttribute:
                        numbers as unknown as ComboboxContainerProps["optionsSourceDatabaseValueAttribute"],
                    databaseAttributeString: new EditableValueBuilder<Big>()
                        .withValue(value)
                        .isReadOnly()
                        .build() as unknown as ComboboxContainerProps["databaseAttributeString"]
                });
            const component = render(<Combobox {...props()} />);
            settle(component, props);

            expect(shownCaption(component)).toBe("Cherry");
            expect(Object.isFrozen(value)).toBe(false);
        });

        it("shows the raw value when no item has it", () => {
            const { component } = setup({ value: "unknown", readOnly: true });

            expect(shownCaption(component)).toContain("unknown");
        });
    });

    describe("the search term follows the input text", () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        /** What the datasource filter lets through: the search term the widget applied. */
        function filtered(ds: ListValueServer): string[] {
            return ds.matching.map(item => captions[item.id]);
        }

        function type(component: RenderResult, props: () => ComboboxContainerProps, text: string): void {
            fireEvent.change(input(component), { target: { value: text } });
            settle(component, props);
        }

        const everything = ["Apple", "Banana", "Cherry", "Date"];
        const withE = ["Apple", "Cherry", "Date"];

        it("in single selection, through typing, selecting, Escape, the toggle button and leaving", () => {
            const ds = server();
            const props = (): ComboboxContainerProps => associationSingleProps({ ds: ds.view(), lazyLoading: true });
            const component = render(<Combobox {...props()} />);
            settle(component, props);
            fireEvent.click(input(component));
            settle(component, props);

            type(component, props, "an");
            expect([input(component).value, filtered(ds)]).toEqual(["an", ["Banana"]]);

            fireEvent.click(component.getByRole("option", { name: "Banana" }));
            settle(component, props);
            expect([input(component).value, filtered(ds)]).toEqual(["", everything]);

            fireEvent.click(input(component));
            type(component, props, "e");
            expect([input(component).value, filtered(ds)]).toEqual(["e", withE]);
            fireEvent.keyDown(input(component), { key: "Escape" });
            settle(component, props);
            expect([input(component).value, filtered(ds)]).toEqual(["", everything]);

            type(component, props, "e");
            fireEvent.click(component.container.querySelector(".widget-combobox-down-arrow")!);
            settle(component, props);
            expect([input(component).value, filtered(ds)]).toEqual(["", everything]);

            type(component, props, "e");
            fireEvent.blur(input(component));
            settle(component, props);
            expect([input(component).value, filtered(ds)]).toEqual(["", everything]);
        });

        it("in multi selection, through typing, selecting, Escape and leaving", () => {
            const ds = server();
            const props = (): ComboboxContainerProps => associationMultiProps({ ds: ds.view(), lazyLoading: true });
            const component = render(<Combobox {...props()} />);
            settle(component, props);
            fireEvent.click(input(component));
            settle(component, props);

            type(component, props, "an");
            expect([input(component).value, filtered(ds)]).toEqual(["an", ["Banana"]]);

            fireEvent.click(component.getByRole("option", { name: "Banana" }));
            settle(component, props);
            expect([input(component).value, filtered(ds)]).toEqual(["", everything]);

            type(component, props, "e");
            fireEvent.keyDown(input(component), { key: "Escape" });
            settle(component, props);
            expect([input(component).value, filtered(ds)]).toEqual(["e", withE]);

            fireEvent.blur(input(component));
            settle(component, props);
            expect([input(component).value, filtered(ds)]).toEqual(["e", withE]);
        });
    });

    describe("association, single selection with lazy loading", () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        it("loads no options until the menu opens, then the first page", () => {
            const ds = server();
            const props = (): ComboboxContainerProps => associationSingleProps({ ds: ds.view(), lazyLoading: true });
            const component = render(<Combobox {...props()} />);
            settle(component, props);

            expect(ds.limit).toBe(0);

            fireEvent.click(input(component));
            settle(component, props);

            expect(ds.limit).toBe(100);
            expect(component.getAllByRole("option").map(option => option.textContent)).toEqual([
                "Apple",
                "Banana",
                "Cherry",
                "Date"
            ]);
        });
    });

    describe("association, single selection", () => {
        beforeEach(() => jest.useFakeTimers());
        afterEach(() => jest.useRealTimers());

        it("filters the loaded options in the browser when the caption is an expression, even with lazy loading", () => {
            const ds = new ListValueBuilder().withItems(allItems).build();
            const component = render(
                <Combobox
                    {...associationSingleProps({
                        ds,
                        lazyLoading: true,
                        captionType: "expression",
                        optionsSourceAssociationCaptionExpression: captionExpression()
                    })}
                />
            );

            fireEvent.click(input(component));
            fireEvent.change(input(component), { target: { value: "Ban" } });
            act(() => jest.runAllTimers());

            expect(component.getAllByRole("option").map(option => option.textContent)).toEqual(["expr:Banana"]);
            // An expression cannot be filtered on the server, so the datasource is never narrowed.
            expect(["never set", undefined]).toContain(currentFilter(ds));
        });

        it("keeps the selected caption while the options datasource reloads", () => {
            const component = render(<Combobox {...associationSingleProps({ ds: list(allItems) })} />);
            expect(shownCaption(component)).toBe("Apple");

            component.rerender(<Combobox {...associationSingleProps({ ds: list.loading() })} />);

            expect(shownCaption(component)).toBe("Apple");
        });
    });
});
