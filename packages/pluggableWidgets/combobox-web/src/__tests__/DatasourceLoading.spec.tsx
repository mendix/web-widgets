import "@testing-library/jest-dom";
jest.mock("../hooks/useFloatingMenu");
import { act, fireEvent, render, RenderResult } from "@testing-library/react";
import { resetIdCounter } from "downshift";
import { ListValue } from "mendix";
import {
    EditableValueBuilder,
    list,
    ListValueBuilder,
    ListValueServer,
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
