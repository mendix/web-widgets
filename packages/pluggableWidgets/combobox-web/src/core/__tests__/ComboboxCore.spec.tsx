import { act, renderHook } from "@testing-library/react";
import { Big } from "big.js";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    actionValue,
    dynamic,
    EditableValueBuilder,
    list,
    ReferenceSetValueBuilder,
    ReferenceValueBuilder,
    SelectionSingleValueBuilder
} from "@mendix/widget-plugin-test-utils";
import { ComboboxContainerProps } from "../../../typings/ComboboxProps";
import {
    allItems,
    associationMultiProps,
    associationSingleProps,
    databaseSingleProps,
    datasource,
    enumerationProps,
    itemA,
    itemB,
    itemC,
    itemD,
    staticProps
} from "../../helpers/__tests__/fixtures";
import { useComboboxCore } from "../../hooks/useComboboxCore";
import { ComboboxCore } from "../ComboboxCore";
import { createComboboxContainer } from "../createComboboxContainer";
import { comboboxTextDefaults } from "../system-texts.defaults";
import { CB_TOKENS as CB } from "../tokens";

function createCore(props: ComboboxContainerProps): ComboboxCore {
    return createComboboxContainer(props).get(CB.core);
}

describe("ComboboxCore", () => {
    describe("single mode (enumeration)", () => {
        it("derives the envelope, flags and hints", () => {
            const snapshot = createCore(enumerationProps()).snapshot;

            expect(snapshot).toMatchObject({
                id: "comboBox1",
                tabIndex: 0,
                mode: "single",
                status: "ready",
                readOnly: false,
                validation: undefined,
                clearable: true,
                filterable: true,
                canSelectAll: false,
                allSelected: "none",
                chips: [],
                a11y: { label: undefined, required: false, describedBy: undefined },
                hints: {
                    readOnlyStyle: "bordered",
                    selectedItemsStyle: "text",
                    selectionMethod: "checkbox",
                    loadingType: "spinner",
                    customContent: "none"
                },
                loading: { lazy: false, isLoading: false, hasMore: false },
                slots: { menuFooter: undefined }
            });
        });

        it("lists the options with captions and marks the selected one", () => {
            const snapshot = createCore(enumerationProps()).snapshot;

            expect(snapshot.options.map(o => [o.id, o.caption, o.selected])).toEqual([
                ["red", "Formatted red", false],
                ["green", "Formatted green", true],
                ["blue", "Formatted blue", false]
            ]);
            expect(snapshot.value).toBe("green");
            expect(snapshot.selected).toMatchObject({ id: "green", caption: "Formatted green", selected: true });
        });

        it("has no selected option when the attribute is empty", () => {
            const attribute = new EditableValueBuilder<string>().withUniverse("red", "green").build();
            const snapshot = createCore(enumerationProps(attribute)).snapshot;

            expect(snapshot.value).toBeNull();
            expect(snapshot.selected).toBeNull();
            expect(snapshot.t("emptyOption")).toBe("Select...");
        });

        it("maps an unavailable selector to the unavailable status", () => {
            const attribute = new EditableValueBuilder<string>().isUnavailable().build();
            const snapshot = createCore(enumerationProps(attribute)).snapshot;

            expect(snapshot.status).toBe("unavailable");
        });

        it("translates texts and formats the parametrised ones", () => {
            const snapshot = createCore(enumerationProps()).snapshot;

            expect(snapshot.t("noOptions")).toBe("No options");
            expect(snapshot.t("clearSelection")).toBe("Clear");
            expect(snapshot.t("removeSelection")).toBe("Remove");
            expect(snapshot.t("selectAll")).toBe("Select all");
            expect(snapshot.t("a11yInstructions")).toBe("Use arrows");
            expect(snapshot.t("a11ySelectedValue", "green")).toBe("Selected value: green");
            expect(snapshot.t("a11yOptionsAvailable", 3)).toBe("Options available: 3");
            expect(snapshot.t("a11yNoOptionSelected")).toBe("No options selected.");
            expect(snapshot.t("a11yNoOption")).toBe("No options");
        });

        it("announces the no options system text when the no options text is empty", () => {
            const props = { ...enumerationProps(), noOptionsText: dynamic.available(" ") };

            expect(createCore(props).snapshot.t("a11yNoOption")).toBe("No options available.");
        });

        it("puts the parameter where the translation has its placeholder", () => {
            const texts = mockTexts(comboboxTextDefaults, {
                a11ySelectedValue: "{1} is geselecteerd",
                a11yOptionsAvailable: "{1} opties beschikbaar"
            });
            const snapshot = createCore({ ...enumerationProps(), texts }).snapshot;

            expect(snapshot.t("a11ySelectedValue", "green")).toBe("green is geselecteerd");
            expect(snapshot.t("a11yOptionsAvailable", 3)).toBe("3 opties beschikbaar");
        });

        it("uses the default texts when the runtime provides none, as in design mode", () => {
            const props = { ...enumerationProps(), texts: undefined } as unknown as ComboboxContainerProps;
            const snapshot = createCore(props).snapshot;

            expect(snapshot.t("clearSelection")).toBe("Clear selection");
            expect(snapshot.t("a11yOptionsAvailable", 3)).toBe("Number of options available: 3");
        });

        it("points describedBy at the validation message when there is one", () => {
            const attribute = new EditableValueBuilder<string>().withUniverse("red").withValidation("Required").build();
            const snapshot = createCore(enumerationProps(attribute)).snapshot;

            expect(snapshot.validation).toBe("Required");
            expect(snapshot.a11y.describedBy).toBe("comboBox1-validation-message");
        });

        it("writes selection commands to the attribute", () => {
            const props = enumerationProps();
            const core = createCore(props);

            core.snapshot.select("red");
            expect(props.attributeEnumeration.setValue).toHaveBeenLastCalledWith("red");

            // The mock attribute keeps "green" selected, so toggling it deselects.
            core.snapshot.toggleItem("green");
            expect(props.attributeEnumeration.setValue).toHaveBeenLastCalledWith(undefined);

            core.snapshot.select("blue");
            core.snapshot.clear();
            expect(props.attributeEnumeration.setValue).toHaveBeenLastCalledWith(undefined);
        });

        it("filters the options when the input value changes", () => {
            const core = createCore(enumerationProps());

            core.snapshot.setInputValue("gree");

            expect(core.snapshot.options.map(o => o.id)).toEqual(["green"]);
        });

        it("runs the filter-input action with the typed text once the debounce elapses", () => {
            jest.useFakeTimers();
            const action = actionValue<NonNullable<ComboboxContainerProps["onChangeFilterInputEvent"]>>();
            const core = createCore(enumerationProps(undefined, { onChangeFilterInputEvent: action }));

            core.snapshot.setInputValue("re");
            expect(action.execute).not.toHaveBeenCalled();

            jest.advanceTimersByTime(200);
            expect(action.execute).toHaveBeenCalledWith({ filterInput: "re" });
            jest.useRealTimers();
        });
    });

    describe("multi mode (association)", () => {
        it("derives chips in the stored order and the select-all state", () => {
            const attr = new ReferenceSetValueBuilder().withValue([itemC, itemA]).build();
            const snapshot = createCore(associationMultiProps({ attr, selectAllButton: true })).snapshot;

            expect(snapshot.mode).toBe("multi");
            expect(snapshot.value).toEqual(["obj_c", "obj_a"]);
            expect(snapshot.chips.map(c => [c.id, c.caption])).toEqual([
                ["obj_c", "Cherry"],
                ["obj_a", "Apple"]
            ]);
            expect(snapshot.selected).toBeNull();
            expect(snapshot.canSelectAll).toBe(true);
            expect(snapshot.allSelected).toBe("some");
            expect(snapshot.options.map(o => [o.id, o.selected])).toEqual([
                ["obj_a", true],
                ["obj_b", false],
                ["obj_c", true],
                ["obj_d", false]
            ]);
        });

        it("joins the selected captions for the text style", () => {
            const attr = new ReferenceSetValueBuilder().withValue([itemA, itemB]).build();
            const snapshot = createCore(associationMultiProps({ attr })).snapshot;

            expect(snapshot.selectedContent).toBe("Apple, Banana");
        });

        it("adds, removes, toggles, clears and selects all through the association", () => {
            const attr = new ReferenceSetValueBuilder().withValue([itemA]).build();
            const core = createCore(associationMultiProps({ attr }));
            const snapshot = core.snapshot;

            snapshot.select("obj_b");
            expect(attr.setValue).toHaveBeenLastCalledWith([itemA, itemB]);

            snapshot.select("obj_a");
            expect(attr.setValue).toHaveBeenCalledTimes(1);

            snapshot.deselect("obj_a");
            expect(attr.setValue).toHaveBeenLastCalledWith([]);

            snapshot.toggleItem("obj_c");
            expect(attr.setValue).toHaveBeenLastCalledWith([itemA, itemC]);

            snapshot.selectAll();
            expect(attr.setValue).toHaveBeenLastCalledWith([itemA, itemB, itemC, itemD]);

            snapshot.clear();
            expect(attr.setValue).toHaveBeenLastCalledWith([]);
        });

        it("reports the forced boxes style as a hint", () => {
            const snapshot = createCore(
                associationMultiProps({ selectedItemsStyle: "text", optionsSourceAssociationCustomContentType: "yes" })
            ).snapshot;

            expect(snapshot.hints.selectedItemsStyle).toBe("boxes");
            expect(snapshot.hints.customContent).toBe("everywhere");
        });
    });

    describe("ui state", () => {
        it("opens, closes and toggles the menu", () => {
            const core = createCore(enumerationProps());
            expect(core.snapshot.isOpen).toBe(false);

            core.snapshot.open();
            expect(core.snapshot.isOpen).toBe(true);

            core.snapshot.toggle();
            expect(core.snapshot.isOpen).toBe(false);

            core.snapshot.toggle();
            core.snapshot.close();
            expect(core.snapshot.isOpen).toBe(false);
        });

        it("highlights one option at a time", () => {
            const core = createCore(enumerationProps());

            core.snapshot.highlight(1);

            expect(core.snapshot.highlightedIndex).toBe(1);
            expect(core.snapshot.options.map(o => o.highlighted)).toEqual([false, true, false]);

            core.snapshot.highlight(-1);
            expect(core.snapshot.options.every(o => !o.highlighted)).toBe(true);
        });

        it("exposes the search term as the input value and keeps a reset silent", () => {
            jest.useFakeTimers();
            const action = actionValue<NonNullable<ComboboxContainerProps["onChangeFilterInputEvent"]>>();
            const core = createCore(enumerationProps(undefined, { onChangeFilterInputEvent: action }));

            core.snapshot.setInputValue("gr");
            expect(core.snapshot.inputValue).toBe("gr");

            core.snapshot.setInputValue("", "reset");
            expect(core.snapshot.inputValue).toBe("");
            expect(core.snapshot.options).toHaveLength(3);

            jest.advanceTimersByTime(200);
            expect(action.execute).toHaveBeenCalledTimes(1);
            expect(action.execute).toHaveBeenCalledWith({ filterInput: "gr" });
            jest.useRealTimers();
        });

        it("drops the filter text when a single-select menu closes and keeps it for a multi-select", () => {
            const single = createCore(enumerationProps());
            single.snapshot.open();
            single.snapshot.setInputValue("gr");
            single.snapshot.close();
            expect(single.snapshot.inputValue).toBe("");

            const multi = createCore(associationMultiProps());
            multi.snapshot.open();
            multi.snapshot.setInputValue("ap");
            multi.snapshot.close();
            expect(multi.snapshot.inputValue).toBe("ap");
        });

        it("runs the enter and leave actions, and leave closes the menu", () => {
            const onEnterEvent = actionValue();
            const onLeaveEvent = actionValue();
            const core = createCore(enumerationProps(undefined, { onEnterEvent, onLeaveEvent }));

            core.snapshot.open();
            core.snapshot.enter();
            expect(onEnterEvent.execute).toHaveBeenCalledTimes(1);
            expect(core.snapshot.isOpen).toBe(true);

            core.snapshot.leave();
            expect(onLeaveEvent.execute).toHaveBeenCalledTimes(1);
            expect(core.snapshot.isOpen).toBe(false);
        });

        it("requests the first page on open when lazy loading, once per datasource filter and read-only state", () => {
            const container = createComboboxContainer(
                associationSingleProps({ lazyLoading: true, captionType: "attribute" })
            );
            const dispose = container.get(CB.setupService).setup();
            const core = container.get(CB.core);
            const loadMore = jest.spyOn(core.selector.options, "loadMore");

            core.snapshot.open();
            core.snapshot.close();
            core.snapshot.open();
            expect(loadMore).toHaveBeenCalledTimes(1);

            container.setProps(
                associationSingleProps({
                    lazyLoading: true,
                    captionType: "attribute",
                    attr: new ReferenceValueBuilder().isReadOnly().build()
                })
            );
            core.snapshot.open();
            expect(loadMore).toHaveBeenCalledTimes(2);

            const filtered = datasource();
            Object.assign(filtered, { filter: { type: "function", name: "contains" } });
            container.setProps(
                associationSingleProps({
                    lazyLoading: true,
                    captionType: "attribute",
                    attr: new ReferenceValueBuilder().isReadOnly().build(),
                    ds: filtered
                })
            );
            core.snapshot.open();
            core.snapshot.open();
            expect(loadMore).toHaveBeenCalledTimes(3);
            dispose();
        });

        it("does not request a page on open without lazy loading", () => {
            const core = createCore(enumerationProps());
            const loadMore = jest.spyOn(core.selector.options, "loadMore");

            core.snapshot.open();

            expect(loadMore).not.toHaveBeenCalled();
        });
    });

    describe("snapshot", () => {
        it("keeps the commands, hints and translate function across props pushes", () => {
            const container = createComboboxContainer(enumerationProps());
            const core = container.get(CB.core);
            const before = core.snapshot;

            container.setProps(enumerationProps());
            const after = core.snapshot;

            expect(after).not.toBe(before);
            expect(after.hints).toBe(before.hints);
            expect(after.select).toBe(before.select);
            expect(after.t).toBe(before.t);
        });

        it("marks the option selected by a props push", () => {
            const container = createComboboxContainer(staticProps());
            const core = container.get(CB.core);

            container.setProps(
                staticProps(new EditableValueBuilder<string | Big | boolean | Date>().withValue("two").build())
            );

            expect(core.snapshot.options.map(o => o.selected)).toEqual([false, true, false]);
            expect(core.snapshot.options.map(o => o.caption)).toEqual(["One", "Two", "Three"]);
        });

        it("returns the cached snapshot until an observable changes", () => {
            const core = createCore(enumerationProps());

            expect(core.snapshot).toBe(core.snapshot);

            core.snapshot.setInputValue("b");

            expect(core.snapshot.options.map(o => o.id)).toEqual(["blue"]);
        });

        it("keeps the snapshot when a push brings no new values, and rebuilds it for one", () => {
            const props = enumerationProps();
            const container = createComboboxContainer(props);
            const dispose = container.get(CB.setupService).setup();
            const core = container.get(CB.core);
            const before = core.snapshot;

            container.setProps({ ...props });
            expect(core.snapshot).toBe(before);

            container.setProps({ ...props, ariaLabel: dynamic.available("Changed") });
            expect(core.snapshot).not.toBe(before);
            dispose();
        });
    });
});

describe("useComboboxCore", () => {
    it("keeps one core per host, so its commands keep their reference, and re-renders once when the search term changes", () => {
        let renders = 0;
        const { result, rerender } = renderHook(
            (props: ComboboxContainerProps) => {
                renders++;
                return useComboboxCore(props);
            },
            { initialProps: enumerationProps() }
        );
        const { setInputValue } = result.current;

        rerender(enumerationProps());
        expect(result.current.setInputValue).toBe(setInputValue);
        const before = renders;

        act(() => {
            result.current.setInputValue("gree");
        });

        expect(renders).toBe(before + 1);
        expect(result.current.options.map(o => o.id)).toEqual(["green"]);
    });

    it("pushes the latest props through the gate on every render", () => {
        const { result, rerender } = renderHook((props: ComboboxContainerProps) => useComboboxCore(props), {
            initialProps: enumerationProps()
        });
        const next = enumerationProps(
            new EditableValueBuilder<string>().withUniverse("red", "green", "blue").withValue("blue").build()
        );

        rerender(next);

        expect(result.current.value).toBe("blue");
    });

    describe("writes to Mendix values after the render commits", () => {
        let rendering = false;
        function useWidget(props: ComboboxContainerProps): ReturnType<typeof useComboboxCore> {
            rendering = true;
            const handle = useComboboxCore(props);
            rendering = false;
            return handle;
        }

        it("sets the datasource limit for new props once the render commits", () => {
            const limitWrites: boolean[] = [];
            const loaded = list(allItems);
            (loaded.setLimit as jest.Mock).mockImplementation(() => limitWrites.push(rendering));
            const { rerender } = renderHook(useWidget, {
                initialProps: associationSingleProps({ ds: list.loading() })
            });

            rerender(associationSingleProps({ ds: loaded }));

            expect(limitWrites).toEqual([false]);
        });

        it("syncs the datasource selection for new props once the render commits", () => {
            const bound = (): ComboboxContainerProps["databaseAttributeString"] =>
                new EditableValueBuilder<string>()
                    .withValue("v_b")
                    .build() as ComboboxContainerProps["databaseAttributeString"];
            const selectionWrites: boolean[] = [];
            const selection = new SelectionSingleValueBuilder().build();
            jest.spyOn(selection, "setSelection").mockImplementation(() => {
                selectionWrites.push(rendering);
            });
            const { rerender } = renderHook(useWidget, {
                initialProps: databaseSingleProps({ ds: list.loading(), databaseAttributeString: bound() })
            });

            rerender(databaseSingleProps({ selection, databaseAttributeString: bound() }));

            expect(selectionWrites).toEqual([false]);
        });
    });

    it("reflects a props update in the same render without a render-phase update", () => {
        const error = jest.spyOn(console, "error").mockImplementation(() => {});
        const { result, rerender } = renderHook((props: ComboboxContainerProps) => useComboboxCore(props), {
            initialProps: associationSingleProps()
        });

        rerender(associationSingleProps({ attr: new ReferenceValueBuilder().withValue(itemB).build() }));

        expect(result.current.value).toBe("obj_b");
        expect(error).not.toHaveBeenCalled();
        error.mockRestore();
    });
});
