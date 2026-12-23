import "@testing-library/jest-dom";
import { act, render, renderHook } from "@testing-library/react";
import { Big } from "big.js";
import { ListValue } from "mendix";
import { isValidElement } from "react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    actionValue,
    dynamic,
    EditableValueBuilder,
    list,
    listWidget,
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
    staticEntry,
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
        it("derives the envelope, flags and settings", () => {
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
                settings: {
                    readOnlyStyle: "bordered",
                    selectedItemsStyle: "text",
                    selectionMethod: "checkbox",
                    loadingType: "spinner",
                    customContentType: "no"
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

            core.snapshot.search("gree");

            expect(core.snapshot.options.map(o => o.id)).toEqual(["green"]);
        });

        it("runs the filter-input action with the typed text once the debounce elapses", () => {
            jest.useFakeTimers();
            const action = actionValue<NonNullable<ComboboxContainerProps["onChangeFilterInputEvent"]>>();
            const core = createCore(enumerationProps(undefined, { onChangeFilterInputEvent: action }));

            core.snapshot.search("re");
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

        it("reports the boxes style that custom content everywhere forces", () => {
            const snapshot = createCore(
                associationMultiProps({ selectedItemsStyle: "text", optionsSourceAssociationCustomContentType: "yes" })
            ).snapshot;

            expect(snapshot.settings.selectedItemsStyle).toBe("boxes");
            expect(snapshot.settings.customContentType).toBe("yes");
        });

        it.each(["no", "yes", "listItem"] as const)(
            "reports custom content type %s as configured, with the other settings",
            customContentType => {
                const snapshot = createCore(
                    associationMultiProps({
                        optionsSourceAssociationCustomContentType: customContentType,
                        readOnlyStyle: "text",
                        selectionMethod: "rowclick",
                        loadingType: "skeleton"
                    })
                ).snapshot;

                expect(snapshot.settings).toEqual({
                    readOnlyStyle: "text",
                    selectedItemsStyle: "boxes",
                    selectionMethod: "rowclick",
                    loadingType: "skeleton",
                    customContentType
                });
            }
        );
    });

    describe("search and events", () => {
        it("holds no interaction state of the View", () => {
            const snapshot = createCore(enumerationProps()).snapshot;

            expect(snapshot).not.toHaveProperty("isOpen");
            expect(snapshot).not.toHaveProperty("inputValue");
            expect(snapshot).not.toHaveProperty("highlightedIndex");
            expect(snapshot.options[0]).toEqual({ id: "red", caption: "Formatted red", selected: false });
            expect(snapshot.searchTerm).toBe("");
        });

        it("narrows the options by the search, runs the filter input action for it, and resets silently", () => {
            jest.useFakeTimers();
            const action = actionValue<NonNullable<ComboboxContainerProps["onChangeFilterInputEvent"]>>();
            const core = createCore(enumerationProps(undefined, { onChangeFilterInputEvent: action }));

            core.snapshot.search("gr");
            expect(core.snapshot.searchTerm).toBe("gr");
            expect(core.snapshot.options.map(o => o.id)).toEqual(["green"]);

            core.snapshot.resetSearch();
            expect(core.snapshot.searchTerm).toBe("");
            expect(core.snapshot.options).toHaveLength(3);

            jest.advanceTimersByTime(200);
            expect(action.execute).toHaveBeenCalledTimes(1);
            expect(action.execute).toHaveBeenCalledWith({ filterInput: "gr" });
            jest.useRealTimers();
        });

        it("runs the enter and leave actions and nothing else", () => {
            const onEnterEvent = actionValue();
            const onLeaveEvent = actionValue();
            const core = createCore(enumerationProps(undefined, { onEnterEvent, onLeaveEvent }));
            core.snapshot.search("gr");

            core.snapshot.enter();
            expect(onEnterEvent.execute).toHaveBeenCalledTimes(1);

            core.snapshot.leave();
            expect(onLeaveEvent.execute).toHaveBeenCalledTimes(1);
            expect(core.snapshot.searchTerm).toBe("gr");
        });

        it("loads the first page on request when lazy loading, once per datasource filter and again after the page was dropped", () => {
            const props = (ds: ListValue): ComboboxContainerProps =>
                associationSingleProps({ lazyLoading: true, captionType: "attribute", ds });
            const container = createComboboxContainer(props(datasource()));
            const dispose = container.get(CB.setupService).setup();
            const core = container.get(CB.core);
            const loadMore = jest.spyOn(core.selector.options, "loadMore");

            core.snapshot.requestOptions();
            core.snapshot.requestOptions();
            expect(loadMore).toHaveBeenCalledTimes(1);

            const dropped = datasource();
            Object.assign(dropped, { limit: 0 });
            container.setProps(props(dropped));
            core.snapshot.requestOptions();
            expect(loadMore).toHaveBeenCalledTimes(2);

            const filtered = datasource();
            Object.assign(filtered, { filter: { type: "function", name: "contains" } });
            container.setProps(props(filtered));
            core.snapshot.requestOptions();
            core.snapshot.requestOptions();
            expect(loadMore).toHaveBeenCalledTimes(3);
            dispose();
        });

        it("loads no page on request without lazy loading", () => {
            const core = createCore(enumerationProps());
            const loadMore = jest.spyOn(core.selector.options, "loadMore");

            core.snapshot.requestOptions();

            expect(loadMore).not.toHaveBeenCalled();
        });
    });

    describe("snapshot", () => {
        it("keeps the options and their array across a props push that changes none of them", () => {
            const container = createComboboxContainer(associationSingleProps());
            const core = container.get(CB.core);
            const before = core.snapshot;

            container.setProps(associationSingleProps({ ds: list(allItems) }));

            expect(core.snapshot.options).toBe(before.options);
            expect(core.snapshot.selected).toBe(before.selected);
        });

        it("replaces only the options whose selection changed", () => {
            const container = createComboboxContainer(associationSingleProps());
            const core = container.get(CB.core);
            const before = core.snapshot.options;

            container.setProps(associationSingleProps({ attr: new ReferenceValueBuilder().withValue(itemB).build() }));
            const after = core.snapshot.options;

            expect(after.map(o => [o.id, o.selected])).toEqual([
                ["obj_a", false],
                ["obj_b", true],
                ["obj_c", false],
                ["obj_d", false]
            ]);
            expect(after.map((o, i) => o === before[i])).toEqual([false, false, true, true]);
        });

        it("keeps the loaded options when more arrive", () => {
            const container = createComboboxContainer(associationSingleProps({ ds: list([itemA, itemB]) }));
            const core = container.get(CB.core);
            const before = core.snapshot.options;

            container.setProps(associationSingleProps({ ds: list(allItems) }));
            const after = core.snapshot.options;

            expect(after.map(o => o.id)).toEqual(["obj_a", "obj_b", "obj_c", "obj_d"]);
            expect(after.slice(0, 2)).toEqual(before);
            expect(after[0]).toBe(before[0]);
            expect(after[1]).toBe(before[1]);
        });

        it("keeps the chips that stay selected", () => {
            const container = createComboboxContainer(
                associationMultiProps({ attr: new ReferenceSetValueBuilder().withValue([itemA, itemB]).build() })
            );
            const core = container.get(CB.core);
            const [chipA, chipB] = core.snapshot.chips;

            container.setProps(
                associationMultiProps({ attr: new ReferenceSetValueBuilder().withValue([itemA, itemB, itemC]).build() })
            );

            expect(core.snapshot.chips.map(c => c.id)).toEqual(["obj_a", "obj_b", "obj_c"]);
            expect(core.snapshot.chips[0]).toBe(chipA);
            expect(core.snapshot.chips[1]).toBe(chipB);
        });

        const customContent = listWidget(i => <b>{`custom ${i.id}`}</b>);

        function reactElementPaths(value: unknown, path: string): string[] {
            if (isValidElement(value)) {
                return [path];
            }
            if (value === null || typeof value !== "object") {
                return [];
            }
            return Object.entries(value).flatMap(([key, child]) => reactElementPaths(child, `${path}.${key}`));
        }

        it.each([
            ["enumeration", enumerationProps()],
            [
                "static",
                staticProps(undefined, {
                    staticDataSourceCustomContentType: "yes",
                    optionsSourceStaticDataSource: [staticEntry("one", "One", <i>custom</i>)]
                })
            ],
            [
                "association single",
                associationSingleProps({
                    optionsSourceAssociationCustomContentType: "yes",
                    optionsSourceAssociationCustomContent: customContent
                })
            ],
            [
                "association multi",
                associationMultiProps({
                    optionsSourceAssociationCustomContentType: "yes",
                    optionsSourceAssociationCustomContent: customContent
                })
            ],
            [
                "database single",
                databaseSingleProps({
                    optionsSourceDatabaseCustomContentType: "yes",
                    optionsSourceDatabaseCustomContent: customContent
                })
            ]
        ])("holds no React element outside the slots (%s)", (_, props) => {
            const { slots, ...rest } = createCore({
                ...props,
                showFooter: true,
                menuFooterContent: <i>footer</i>
            }).snapshot;

            expect(reactElementPaths(rest, "snapshot")).toEqual([]);
            expect(slots.menuFooter).toBeDefined();
        });

        it.each([
            [
                "association",
                associationSingleProps({
                    optionsSourceAssociationCustomContentType: "listItem",
                    optionsSourceAssociationCustomContent: customContent
                })
            ],
            [
                "database",
                databaseSingleProps({
                    optionsSourceDatabaseCustomContentType: "listItem",
                    optionsSourceDatabaseCustomContent: customContent
                })
            ]
        ])("hands out an item's custom content through a slot (%s)", (_, props) => {
            const { optionContent } = createCore(props).snapshot.slots;

            expect(render(<>{optionContent?.("obj_b")}</>).container).toHaveTextContent("custom obj_b");
            expect(optionContent?.("unknown")).toBeUndefined();
        });

        it("hands out a static entry's custom content through a slot", () => {
            const props = staticProps(undefined, {
                staticDataSourceCustomContentType: "yes",
                optionsSourceStaticDataSource: [staticEntry("one", "One"), staticEntry("two", "Two", <i>custom</i>)]
            });
            const { optionContent } = createCore(props).snapshot.slots;

            expect(render(<>{optionContent?.("1")}</>).container).toHaveTextContent("custom");
            expect(optionContent?.("0")).toBeUndefined();
        });

        it("has no option content slot without custom content", () => {
            expect(createCore(associationSingleProps()).snapshot.slots.optionContent).toBeUndefined();
            expect(createCore(enumerationProps()).snapshot.slots.optionContent).toBeUndefined();
        });

        it("keeps the commands, settings and translate function across props pushes", () => {
            const container = createComboboxContainer(enumerationProps());
            const core = container.get(CB.core);
            const before = core.snapshot;

            container.setProps(enumerationProps());
            const after = core.snapshot;

            expect(after).not.toBe(before);
            expect(after.settings).toBe(before.settings);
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

            core.snapshot.search("b");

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
        const { search } = result.current;

        rerender(enumerationProps());
        expect(result.current.search).toBe(search);
        const before = renders;

        act(() => {
            result.current.search("gree");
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
