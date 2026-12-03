import { Big } from "big.js";
import { ActionValue, EditableValue } from "mendix";
import { runInAction } from "mobx";
import { ReactElement, useEffect } from "react";
import { RefFilterStore, RefFilterStoreProps } from "@mendix/widget-plugin-dropdown-filter/stores/RefFilterStore";
import { FilterAPI, useFilterAPI } from "@mendix/widget-plugin-filtering/context";
import { NumberFilterController } from "@mendix/widget-plugin-filtering/controllers/input/NumberInputController";
import { StringFilterController } from "@mendix/widget-plugin-filtering/controllers/input/StringInputController";
import { BaseStoreProvider } from "@mendix/widget-plugin-filtering/custom-filter-api/BaseStoreProvider";
import { DateStoreProvider } from "@mendix/widget-plugin-filtering/custom-filter-api/DateStoreProvider";
import { EnumStoreProvider } from "@mendix/widget-plugin-filtering/custom-filter-api/EnumStoreProvider";
import { NumberStoreProvider } from "@mendix/widget-plugin-filtering/custom-filter-api/NumberStoreProvider";
import { StringStoreProvider } from "@mendix/widget-plugin-filtering/custom-filter-api/StringStoreProvider";
import { useBasicSync } from "@mendix/widget-plugin-filtering/helpers/useBasicSync";
import { DateInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/DateInputFilterStore";
import { NumberInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/NumberInputFilterStore";
import { StringInputFilterStore } from "@mendix/widget-plugin-filtering/stores/input/StringInputFilterStore";
import { Date_InputFilterInterface } from "@mendix/widget-plugin-filtering/typings/InputFilterInterface";
import { disposeBatch } from "@mendix/widget-plugin-mobx-kit/disposeBatch";
import { GateProvider } from "@mendix/widget-plugin-mobx-kit/GateProvider";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import { useSetup } from "@mendix/widget-plugin-mobx-kit/react/useSetup";
import { ValueHarnessContainerProps } from "../../typings/ValueHarnessProps";
import { HarnessRoot } from "../model/HarnessRoot";

interface ProbeProps {
    root: HarnessRoot;
    props: ValueHarnessContainerProps;
}

type InnerProps = ProbeProps & { filterAPI: FilterAPI };

/** Like the filter widgets' hocs: read the filter API from context, then create the store. */
function withFilterAPI(Inner: (props: InnerProps) => ReactElement): (props: ProbeProps) => ReactElement {
    return function FilterAPIProbe(props) {
        const api = useFilterAPI();
        if (api.hasError) {
            return <span className="widget-value-harness__error">{api.error.message}</span>;
        }
        return <Inner {...props} filterAPI={api.value} />;
    };
}

/** Runs `fn` once after mount and disposes what it returns on unmount. */
function useOnMount(fn: () => () => void): void {
    // eslint-disable-next-line react-hooks/exhaustive-deps -- registers once, like useSetup
    useEffect(fn, []);
}

/** The providers type their store as the widget-facing interface; the harness also reads the condition. */
class TextStoreProvider extends StringStoreProvider {
    get filterStore(): StringInputFilterStore {
        return this._store;
    }
}

class AmountStoreProvider extends NumberStoreProvider {
    get filterStore(): NumberInputFilterStore {
        return this._store;
    }
}

class DateFilterStoreProvider extends DateStoreProvider {
    get filterStore(): DateInputFilterStore {
        return this._store;
    }
}

function TextFilter({ root, props, filterAPI }: InnerProps): ReactElement {
    const { filterStore: store } = useSetup(
        () => new TextStoreProvider(filterAPI, { attributes: [props.nameAttr], dataKey: "text" })
    );
    const controller = useSetup(
        () =>
            new StringFilterController({
                filter: store,
                defaultFilter: "contains",
                adjustableFilterFunction: true,
                changeDelay: 500
            })
    );
    useBasicSync(savedAttribute(props, props.stringAttr), store);

    useOnMount(() => {
        const [add, dispose] = disposeBatch();
        add(
            root.recorder.track("filter.text", () => ({
                fn: store.filterFunction,
                value: store.arg1.value,
                input: controller.input1.value,
                condition: root.describe(store.condition)
            }))
        );
        add(
            root.recorder.addActions({
                setTextFilter: (fn, value) =>
                    controller.handleSetValue(false, { operators: fn, stringValue: value as string } as SetValueArgs),
                typeTextFilter: text => controller.input1.setValue(String(text))
            })
        );
        add(root.addClearer(() => controller.handleResetValue(false)));
        return dispose;
    });

    return <span data-filter="text" />;
}

function NumberFilter({ root, props, filterAPI }: InnerProps): ReactElement {
    const { filterStore: store } = useSetup(
        () => new AmountStoreProvider(filterAPI, { attributes: [props.amountAttr], dataKey: "number" })
    );
    const controller = useSetup(
        () =>
            new NumberFilterController({
                filter: store,
                defaultFilter: "equal",
                adjustableFilterFunction: true,
                changeDelay: 500
            })
    );
    useBasicSync(savedAttribute(props, props.decimalAttr), store);

    useOnMount(() => {
        const [add, dispose] = disposeBatch();
        add(
            root.recorder.track("filter.number", () => ({
                fn: store.filterFunction,
                value: store.arg1.value,
                condition: root.describe(store.condition)
            }))
        );
        add(
            root.recorder.addActions({
                setNumberFilter: (fn, value) =>
                    controller.handleSetValue(false, {
                        operators: fn,
                        numberValue: value === null || value === undefined ? undefined : new Big(value as string)
                    } as SetValueArgs)
            })
        );
        add(root.addClearer(() => controller.handleResetValue(false)));
        return dispose;
    });

    return <span data-filter="number" />;
}

function DateFilter({ root, props, filterAPI }: InnerProps): ReactElement {
    const { filterStore: store } = useSetup(
        () => new DateFilterStoreProvider(filterAPI, { attributes: [props.dateAttr], dataKey: "date" })
    );

    useOnMount(() => {
        const [add, dispose] = disposeBatch();
        // As DatePickerController.setup in datagrid-date-filter-web.
        store.UNSAFE_setDefaults(["equal"], true);
        add(
            root.recorder.track("filter.date", () => ({
                fn: store.filterFunction,
                value: store.arg1.value,
                value2: store.arg2.value,
                condition: root.describe(store.condition)
            }))
        );
        add(
            root.recorder.addActions({
                // As DatePickerController.handleSetValue in datagrid-date-filter-web.
                setDateFilter: (fn, start, end) =>
                    runInAction(() => {
                        store.filterFunction = fn as Date_InputFilterInterface["filterFunction"];
                        store.arg1.value = toDate(start);
                        store.arg2.value = toDate(end);
                    })
            })
        );
        add(root.addClearer(() => store.clear()));
        return dispose;
    });

    return <span data-filter="date" />;
}

function EnumFilter({ root, props, filterAPI }: InnerProps): ReactElement {
    const { store } = useSetup(
        () => new EnumStoreProvider(filterAPI, { attributes: [props.statusAttr], dataKey: "enum" })
    );

    useOnMount(() => {
        const [add, dispose] = disposeBatch();
        add(
            root.recorder.track("filter.enum", () => ({
                selected: [...store.selected],
                options: store.options.map(o => o.value),
                condition: root.describe(store.condition)
            }))
        );
        add(
            root.recorder.addActions({
                selectEnumOptions: values => store.setSelected(asStrings(values))
            })
        );
        add(root.addClearer(() => store.clear()));
        return dispose;
    });

    return <span data-filter="enum" />;
}

class RefStoreProvider extends BaseStoreProvider<RefFilterStore> {
    protected _store: RefFilterStore;
    protected filterAPI: FilterAPI;
    readonly dataKey = "ref";

    constructor(filterAPI: FilterAPI, gate: DerivedPropsGate<RefFilterStoreProps>) {
        super();
        this.filterAPI = filterAPI;
        this._store = new RefFilterStore({ gate, initCond: null });
    }

    get store(): RefFilterStore {
        return this._store;
    }
}

function refProps(props: ValueHarnessContainerProps): RefFilterStoreProps {
    return {
        refEntity: props.categoryRef,
        refOptions: props.categoryOptions,
        refCaption: props.categoryCaption,
        searchAttrId: props.categoryCaption.id,
        fetchOptionsLazy: false
    };
}

/** Same wiring as withLinkedRefStore in datagrid-dropdown-filter-web: own gate, updated after each render. */
function RefFilter({ root, props, filterAPI }: InnerProps): ReactElement {
    const gp = useConst(() => new GateProvider(refProps(props)));
    useEffect(() => {
        gp.setProps(refProps(props));
    });
    const { store } = useSetup(() => new RefStoreProvider(filterAPI, gp.gate));

    useOnMount(() => {
        const [add, dispose] = disposeBatch();
        add(
            root.recorder.track("filter.ref", () => ({
                selected: store.selectedOptions.map(o => o.caption),
                selectedCount: store.selected.size,
                options: store.options.map(o => o.caption),
                isLoading: store.isLoading,
                hasMore: store.hasMore,
                condition: root.describe(store.condition)
            }))
        );
        add(
            root.recorder.addActions({
                selectRefOptions: captions => {
                    const wanted = asStrings(captions);
                    const ids = wanted.map(caption => {
                        const option = store.options.find(o => o.caption === caption || o.value === caption);
                        if (!option) {
                            throw new Error(`No category option "${caption}"`);
                        }
                        return option.value;
                    });
                    store.setSelected(ids);
                },
                searchRefOptions: text => store.search.setBuffer(String(text))
            })
        );
        add(root.addClearer(() => store.clear()));
        return dispose;
    });

    return <span data-filter="ref" />;
}

export const TextFilterProbe = withFilterAPI(TextFilter);
export const NumberFilterProbe = withFilterAPI(NumberFilter);
export const DateFilterProbe = withFilterAPI(DateFilter);
export const EnumFilterProbe = withFilterAPI(EnumFilter);
export const RefFilterProbe = withFilterAPI(RefFilter);

type SetValueArgs = Parameters<StringFilterController["handleSetValue"]>[1];

function savedAttribute<T extends string | Big>(
    props: ValueHarnessContainerProps,
    attr: EditableValue<T>
): { valueAttribute?: EditableValue<T>; onChange?: ActionValue } {
    return props.filterSavesToAttributes ? { valueAttribute: attr, onChange: props.action } : {};
}

function toDate(value: unknown): Date | undefined {
    if (value === null || value === undefined || value === "") {
        return undefined;
    }
    return new Date(value as string | number);
}

function asStrings(values: unknown): string[] {
    return (Array.isArray(values) ? values : [values]).map(String);
}
