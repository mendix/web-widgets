import { ListAttributeValue, ListValue, ObjectItem } from "mendix";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    attrId,
    dynamic,
    EditableValueBuilder,
    list,
    listAttribute,
    ListValueBuilder,
    obj,
    SelectionSingleValueBuilder
} from "@mendix/widget-plugin-test-utils";
import { ComboboxContainerProps } from "../../../../typings/ComboboxProps";
import { comboboxTextDefaults } from "../../../core/system-texts.defaults";
import { createSelector as createHarness, SelectorHarness } from "../../__tests__/harness";
import { DatabaseSingleSelectionSelector } from "../DatabaseSingleSelectionSelector";

function createSelector(props: ComboboxContainerProps): SelectorHarness<DatabaseSingleSelectionSelector> {
    return createHarness<DatabaseSingleSelectionSelector>(props);
}

type PropsOverrides = {
    items: ObjectItem[];
    values: Map<string, string>;
    targetValue?: string;
    validation?: string;
    selection?: ReturnType<SelectionSingleValueBuilder["build"]>;
    ds?: ListValue;
};

function buildProps({ items, values, targetValue, validation, selection, ds }: PropsOverrides): ComboboxContainerProps {
    const valueAttr = listAttribute<string>(item => values.get(item.id) ?? "", attrId("value")) as ListAttributeValue<
        string | Big
    >;
    const captionAttr = listAttribute<string>(item => `caption_${item.id}`, attrId("caption"));

    const targetAttr = new EditableValueBuilder<string>().withValue(targetValue).withValidation(validation).build();

    return {
        name: "comboBox",
        id: "comboBox1",
        source: "database",
        optionsSourceType: "association",
        optionsSourceDatabaseDataSource: ds ?? list(items),
        optionsSourceDatabaseItemSelection: selection ?? new SelectionSingleValueBuilder().build(),
        optionsSourceDatabaseCaptionType: "attribute",
        optionsSourceDatabaseCaptionAttribute: captionAttr,
        optionsSourceDatabaseValueAttribute: valueAttr,
        databaseAttributeString: targetAttr as any,
        emptyOptionText: dynamic.available("Select..."),
        optionsSourceDatabaseCustomContentType: "no",
        optionsSourceAssociationCustomContentType: "no",
        staticDataSourceCustomContentType: "no",
        optionsSourceAssociationCaptionType: "attribute",
        clearable: true,
        filterType: "contains",
        lazyLoading: false,
        loadingType: "spinner",
        customEditability: "default",
        customEditabilityExpression: dynamic.available(false),
        filterInputDebounceInterval: 200,
        selectedItemsStyle: "text",
        readOnlyStyle: "bordered",
        selectionMethod: "checkbox",
        selectAllButton: false,
        texts: mockTexts(comboboxTextDefaults),
        ariaRequired: dynamic.available(true),
        showFooter: false,
        selectedItemsSorting: "none",
        attributeEnumeration: new EditableValueBuilder<string>().build(),
        attributeBoolean: new EditableValueBuilder<boolean>().build(),
        attributeAssociation: undefined as any,
        staticAttribute: new EditableValueBuilder<string>().build(),
        optionsSourceStaticDataSource: []
    } as ComboboxContainerProps;
}

describe("DatabaseSingleSelectionSelector — external target-attribute changes", () => {
    const optionA = obj("A");
    const optionB = obj("B");
    const items = [optionA, optionB];
    const values = new Map<string, string>([
        [optionA.id, "v1"],
        [optionB.id, "v2"]
    ]);

    it("resolves currentId from targetAttribute.value on the first props", () => {
        const { selector } = createSelector(buildProps({ items, values, targetValue: "v1" }));

        expect(selector.currentId).toBe(optionA.id);
    });

    it("refreshes currentId when targetAttribute.value changes externally after a selection exists", () => {
        // WC-3355: without this behavior, an external value change (e.g. from a microflow)
        // leaves currentId pointing at the stale option.
        const selection = new SelectionSingleValueBuilder();
        const { selector, setProps } = createSelector(
            buildProps({ items, values, targetValue: "v1", selection: selection.build() })
        );
        expect(selector.currentId).toBe(optionA.id);

        setProps(buildProps({ items, values, targetValue: "v2", selection: selection.build() }));
        expect(selector.currentId).toBe(optionB.id);
    });

    it("falls back to loadSelectedValue when new value is not in loaded options", () => {
        const selection = new SelectionSingleValueBuilder();
        const soleItems = [optionA];
        const soleValues = new Map<string, string>([[optionA.id, "v1"]]);
        const { selector, setProps } = createSelector(
            buildProps({ items: soleItems, values: soleValues, targetValue: "v1", selection: selection.build() })
        );
        const loadSpy = jest.spyOn(selector.options, "loadSelectedValue");

        setProps(
            buildProps({ items: soleItems, values: soleValues, targetValue: "v-unknown", selection: selection.build() })
        );

        expect(loadSpy).toHaveBeenCalledWith("v-unknown", expect.anything());
    });

    it("leaves a search alone when its results do not hold the bound value", () => {
        const selection = new SelectionSingleValueBuilder();
        const { selector, setProps } = createSelector(
            buildProps({ items, values, targetValue: "v1", selection: selection.build() })
        );
        const loadSpy = jest.spyOn(selector.options, "loadSelectedValue");

        selector.options.setSearchTerm("B");
        setProps(buildProps({ items: [optionB], values, targetValue: "v1", selection: selection.build() }));

        expect(loadSpy).not.toHaveBeenCalled();
    });

    it("clears currentId and selection when targetAttribute.value is cleared externally", () => {
        const selection = new SelectionSingleValueBuilder();
        const { selector, setProps } = createSelector(
            buildProps({ items, values, targetValue: "v1", selection: selection.build() })
        );
        expect(selector.currentId).toBe(optionA.id);
        expect(selection.build().selection).toBe(optionA);
        // The client renders the widget's own selection change before an outside change lands (seen on Mendix 11.15).
        setProps(buildProps({ items, values, targetValue: "v1", selection: selection.build() }));

        setProps(buildProps({ items, values, targetValue: undefined, selection: selection.build() }));

        expect(selector.currentId).toBeNull();
        expect(selection.build().selection).toBeUndefined();
    });

    it("keeps currentId and leaves the selection alone when targetAttribute.value is unchanged", () => {
        const selection = new SelectionSingleValueBuilder();
        const setSelection = selection.build().setSelection;
        const { selector, setProps } = createSelector(
            buildProps({ items, values, targetValue: "v1", selection: selection.build() })
        );
        expect(setSelection).toHaveBeenCalledTimes(1);

        setProps(buildProps({ items, values, targetValue: "v1", selection: selection.build() }));

        expect(selector.currentId).toBe(optionA.id);
        expect(setSelection).toHaveBeenCalledTimes(1);
    });

    it("keeps the bound option and its caption when a search leaves it out of the loaded options", () => {
        const { selector, setProps } = createSelector(buildProps({ items, values, targetValue: "v1" }));
        expect(selector.currentId).toBe(optionA.id);

        selector.options.setSearchTerm("B");
        setProps(buildProps({ items: [optionB], values, targetValue: "v1" }));

        expect(selector.currentId).toBe(optionA.id);
        expect(selector.caption.get(optionA.id)).toBe(`caption_${optionA.id}`);
    });

    it("keeps the bound option and its caption when the control turns read-only and loads no options", () => {
        const { selector, setProps } = createSelector(buildProps({ items, values, targetValue: "v1" }));
        expect(selector.currentId).toBe(optionA.id);

        const readOnly = buildProps({ items: [], values, targetValue: "v1" });
        readOnly.databaseAttributeString = new EditableValueBuilder<string>().withValue("v1").isReadOnly().build();
        setProps(readOnly);

        expect(selector.readOnly).toBe(true);
        expect(selector.currentId).toBe(optionA.id);
        expect(selector.caption.get(optionA.id)).toBe(`caption_${optionA.id}`);
    });

    it("drops a kept option once the bound value no longer matches it", () => {
        const { selector, setProps } = createSelector(buildProps({ items, values, targetValue: "v1" }));

        setProps(buildProps({ items: [optionB], values, targetValue: "v-other" }));

        expect(selector.currentId).toBeNull();
    });

    it("takes the datasource selection as the value when no target attribute is bound", () => {
        const selection = new SelectionSingleValueBuilder().withSelected(optionB).build();
        const props = { ...buildProps({ items, values, selection }), databaseAttributeString: undefined };

        const { selector } = createSelector(props);

        expect(selector.currentId).toBe(optionB.id);
    });
});

describe("DatabaseSingleSelectionSelector — writing and read-only", () => {
    const optionA = obj("A");
    const optionB = obj("B");
    const items = [optionA, optionB];
    const values = new Map<string, string>([
        [optionA.id, "v1"],
        [optionB.id, "v2"]
    ]);

    it("writes the value attribute and the selection", () => {
        const selection = new SelectionSingleValueBuilder();
        const props = buildProps({ items, values, selection: selection.build() });
        const { selector, setProps } = createSelector(props);

        selector.setValue(optionA.id);

        expect(props.databaseAttributeString!.setValue).toHaveBeenLastCalledWith("v1");
        expect(selection.build().selection).toBe(optionA);
        setProps(buildProps({ items, values, targetValue: "v1", selection: selection.build() }));
        expect(selector.currentId).toBe(optionA.id);
    });

    it("clears the value attribute and the selection", () => {
        const selection = new SelectionSingleValueBuilder().withSelected(optionA);
        const props = buildProps({ items, values, targetValue: "v1", selection: selection.build() });
        const { selector, setProps } = createSelector(props);
        expect(selector.currentId).toBe(optionA.id);

        selector.setValue(null);

        expect(props.databaseAttributeString!.setValue).toHaveBeenLastCalledWith(undefined);
        expect(selection.build().selection).toBeUndefined();
        setProps(buildProps({ items, values, selection: selection.build() }));
        expect(selector.currentId).toBeNull();
    });

    it("is unavailable, with no value yet, while the datasource loads for the first time", () => {
        const props = buildProps({ items, values, targetValue: "v1", ds: list.loading() });
        const { selector } = createSelector(props);

        expect(selector.status).toBe("unavailable");
        expect(selector.currentId).toBeNull();
    });

    it("reports loading on a later reload and becomes available when it ends", () => {
        const { selector, setProps } = createSelector(buildProps({ items, values, targetValue: "v1" }));
        expect(selector.status).toBe("available");

        setProps(buildProps({ items, values, targetValue: "v1", ds: list.loading() }));
        expect(selector.status).toBe("loading");

        setProps(buildProps({ items, values, targetValue: "v1" }));
        expect(selector.status).toBe("available");
    });

    it("keeps the placeholder while a datasource that starts unavailable loads for the first time", () => {
        const { selector, setProps } = createSelector(
            buildProps({ items, values, targetValue: "v1", ds: new ListValueBuilder().isUnavailable().build() })
        );
        expect(selector.status).toBe("unavailable");

        setProps(buildProps({ items, values, targetValue: "v1", ds: list.loading() }));
        expect(selector.status).toBe("unavailable");

        setProps(buildProps({ items, values, targetValue: "v1" }));
        expect(selector.status).toBe("available");
    });

    it("lets a datasource without lazy loading finish loading while the attribute is available", () => {
        const ds = list.loading();
        createSelector(buildProps({ items, values, targetValue: "v1", ds }));

        expect(ds.setLimit).not.toHaveBeenCalledWith(0);
    });

    it("becomes available once the first load ends", () => {
        const { selector, setProps } = createSelector(
            buildProps({ items, values, targetValue: "v1", ds: list.loading() })
        );
        expect(selector.status).toBe("unavailable");

        setProps(buildProps({ items, values, targetValue: "v1" }));
        expect(selector.status).toBe("available");
        expect(selector.currentId).toBe(optionA.id);
    });

    it("is read-only and loads no options when custom editability is 'never'", () => {
        const props = { ...buildProps({ items, values, targetValue: "v1" }), customEditability: "never" as const };
        const { selector } = createSelector(props);

        expect(selector.readOnly).toBe(true);
        expect(props.optionsSourceDatabaseDataSource!.setLimit).toHaveBeenCalledWith(0);
    });

    it("resolves captions and passes validation and clearable through", () => {
        const props = buildProps({ items, values, targetValue: "v1", validation: "Required" });
        const { selector } = createSelector(props);

        expect(selector.caption.get(optionA.id)).toBe(`caption_${optionA.id}`);
        expect(selector.caption.get(null)).toBe("Formatted v1");
        expect(selector.validation).toBe("Required");
        expect(selector.clearable).toBe(true);
    });
});

describe("DatabaseSingleSelectionSelector — lazy loading", () => {
    const optionA = obj("A");
    const values = new Map<string, string>([[optionA.id, "v1"]]);

    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it("drops the bound-value lookup and requests a full first page on load more", () => {
        // The lookup narrows the datasource to the bound value, which then reports no more items.
        const ds = list([]);
        const props = { ...buildProps({ items: [], values, targetValue: "v1", ds }), lazyLoading: true };
        const { selector } = createSelector(props);
        expect(ds.setLimit).toHaveBeenLastCalledWith(1);

        selector.options.loadMore();
        jest.runAllTimers();

        expect(ds.setFilter).toHaveBeenCalledTimes(1);
        expect(ds.setFilter).toHaveBeenCalledWith(undefined);
        expect(ds.setLimit).toHaveBeenLastCalledWith(100);
        expect(selector.options.isLoading).toBe(true);
    });

    function lookingUpBoundValue(): { ds: ListValue; selector: DatabaseSingleSelectionSelector } {
        const ds = list([]);
        const props = { ...buildProps({ items: [], values, targetValue: "v1", ds }), lazyLoading: true };
        const { selector } = createSelector(props);
        expect(ds.setLimit).toHaveBeenLastCalledWith(1);
        return { ds, selector };
    }

    it("requests a full first page when a search starts before the menu requests it", () => {
        const { ds, selector } = lookingUpBoundValue();

        selector.options.setSearchTerm("a");
        selector.options.requestFirstPage();
        jest.runAllTimers();

        expect(ds.setLimit).toHaveBeenLastCalledWith(100);
    });

    it("requests a full first page when the menu requests it before a search starts", () => {
        const { ds, selector } = lookingUpBoundValue();

        selector.options.requestFirstPage();
        selector.options.setSearchTerm("a");
        jest.runAllTimers();

        expect(ds.setLimit).toHaveBeenLastCalledWith(100);
    });

    it("pages as usual on load more when no lookup is active", () => {
        const ds = new ListValueBuilder().withItems([optionA]).withLimit(100).withHasMore(true).build();
        const props = { ...buildProps({ items: [optionA], values, targetValue: "v1", ds }), lazyLoading: true };
        const { selector } = createSelector(props);

        selector.options.loadMore();

        expect(ds.setFilter).not.toHaveBeenCalled();
        expect(ds.setLimit).toHaveBeenLastCalledWith(200);
    });
});
