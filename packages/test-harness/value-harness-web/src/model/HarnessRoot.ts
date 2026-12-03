import { Big } from "big.js";
import { EditableValue, ListValue, ObjectItem } from "mendix";
import { computed, makeObservable } from "mobx";
import { WidgetFilterAPI } from "@mendix/widget-plugin-filtering/context";
import { CombinedFilter } from "@mendix/widget-plugin-filtering/stores/generic/CombinedFilter";
import { CustomFilterHost } from "@mendix/widget-plugin-filtering/stores/generic/CustomFilterHost";
import { DatasourceService } from "@mendix/widget-plugin-grid/core/Datasource.service";
import { disposeBatch } from "@mendix/widget-plugin-mobx-kit/disposeBatch";
import { GateProvider } from "@mendix/widget-plugin-mobx-kit/GateProvider";
import { DerivedPropsGate, SetupComponent } from "@mendix/widget-plugin-mobx-kit/main";
import { SetupHost } from "@mendix/widget-plugin-mobx-kit/SetupHost";
import { SortAPI } from "@mendix/widget-plugin-sorting/react/context";
import { SortStoreHost } from "@mendix/widget-plugin-sorting/stores/SortStoreHost";
import { SortInstruction } from "@mendix/widget-plugin-sorting/types/store";
import { QueryParamsService } from "./QueryParams.service";
import { ValueHarnessContainerProps } from "../../typings/ValueHarnessProps";
import { describeCondition, NameOf } from "../harness/describe";
import { Recorder } from "../harness/recorder";

class HarnessSetupHost extends SetupHost {}

type EditableKey = "string" | "decimal" | "enum";

/** The XML key is `items` (mxcli cannot address a datasource property keyed `datasource` next to a second one); DatasourceService reads `datasource`. */
export type GateProps = ValueHarnessContainerProps & { datasource: ListValue };

function toGateProps(props: ValueHarnessContainerProps): GateProps {
    return { ...props, datasource: props.items };
}

/**
 * Builds the shared query, filter and sort models from the widget props the way Gallery's container does
 * (DatasourceService, CustomFilterHost + CombinedFilter, SortStoreHost, a query params service), and records them.
 * Filter and sort stores come from child components, as the filter and sort widgets add them.
 */
export class HarnessRoot implements SetupComponent {
    readonly host = new HarnessSetupHost();
    readonly recorder: Recorder;
    readonly gate: DerivedPropsGate<GateProps>;
    readonly query: DatasourceService;
    readonly filterHost = new CustomFilterHost();
    readonly combinedFilter: CombinedFilter;
    readonly sortHost: SortStoreHost;
    readonly filterAPI: WidgetFilterAPI;
    readonly sortAPI: SortAPI;

    private readonly clearers = new Set<() => void>();
    private readonly gateProvider: GateProvider<GateProps>;
    private lastProps: ValueHarnessContainerProps;

    constructor(props: ValueHarnessContainerProps) {
        this.lastProps = props;
        this.recorder = new Recorder(props.harnessName);
        this.gateProvider = new GateProvider(toGateProps(props));
        this.gate = this.gateProvider.gate;

        this.query = new DatasourceService(this.host, this.gate);
        this.combinedFilter = new CombinedFilter(this.host, {
            stableKey: props.harnessName,
            inputs: [this.filterHost]
        });
        this.filterAPI = new WidgetFilterAPI(`ValueHarness:${props.harnessName}`, this.filterHost);
        this.sortHost = new SortStoreHost({ initSort: props.items.sortOrder });
        this.sortAPI = { version: 1, host: this.sortHost };
        new QueryParamsService(this.host, this.query, this.combinedFilter, this.sortHost);
        this.combinedFilter.hydrate(props.items.filter);

        this.host.add(this);

        makeObservable(this, { names: computed });
    }

    /** Called after every render; counts a props update when Mendix passed a new props object. */
    receive(props: ValueHarnessContainerProps): void {
        if (props !== this.lastProps || this.recorder.handle.props === 0) {
            this.lastProps = props;
            this.recorder.countPropsUpdate();
            this.gateProvider.setProps(toGateProps(props));
        }
    }

    get names(): Map<string, string> {
        const p = this.gate.props;
        const names = new Map<string, string>([
            [p.nameAttr.id, "name"],
            [p.amountAttr.id, "amount"],
            [p.dateAttr.id, "date"],
            [p.statusAttr.id, "status"],
            [p.categoryRef.id, "category"],
            [p.categoryCaption.id, "category.caption"]
        ]);
        for (const item of p.categoryOptions.items ?? []) {
            const caption = p.categoryCaption.get(item).value;
            if (caption !== undefined) {
                names.set(item.id, caption);
            }
        }
        return names;
    }

    /** Filter probes register how to clear their filter, for the `clearFilters` action. */
    addClearer(clear: () => void): () => void {
        this.clearers.add(clear);
        return () => this.clearers.delete(clear);
    }

    nameOf: NameOf = id => this.names.get(id);

    idOf(name: string): string {
        for (const [id, n] of this.names) {
            if (n === name) {
                return id;
            }
        }
        throw new Error(`Unknown attribute "${name}". Known: name, amount, date, status`);
    }

    describe = (cond: Parameters<typeof describeCondition>[0]): string | null => describeCondition(cond, this.nameOf);

    sortNames = (order: SortInstruction[] | undefined): Array<[string, string]> | null =>
        order ? order.map(([id, dir]) => [this.nameOf(id) ?? id, dir]) : null;

    setup(): () => void {
        const [add, disposeAll] = disposeBatch();
        const { recorder } = this;
        const props = (): ValueHarnessContainerProps => this.gate.props;

        add(recorder.track("stringAttr", () => editableJson(props().stringAttr)));
        add(recorder.track("decimalAttr", () => editableJson(props().decimalAttr)));
        add(
            recorder.track("enumAttr", () => {
                const attr = props().enumAttr;
                return {
                    ...editableJson(attr),
                    universe: attr.universe ?? null,
                    captions: attr.universe?.map(v => attr.formatter.format(v)) ?? null
                };
            })
        );
        add(
            recorder.track("expression", () => ({ status: props().expression.status, value: props().expression.value }))
        );
        add(
            recorder.track("action", () => {
                const action = props().action;
                return action ? { canExecute: action.canExecute, isExecuting: action.isExecuting } : null;
            })
        );
        add(recorder.track("datasource", () => this.listJson(props().items)));
        add(recorder.track("datasource.items", () => this.itemNames(props().items.items)));
        add(recorder.track("categoryOptions", () => this.listJson(props().categoryOptions)));
        add(
            recorder.track("query", () => ({
                isFirstLoad: this.query.isFirstLoad,
                isRefreshing: this.query.isRefreshing,
                isFetchingNextBatch: this.query.isFetchingNextBatch,
                offset: this.query.offset,
                limit: this.query.limit,
                totalCount: this.query.totalCount,
                hasMoreItems: this.query.hasMoreItems,
                itemCount: this.query.items?.length
            }))
        );
        add(recorder.track("filter.combined", () => this.describe(this.combinedFilter.filter)));
        add(recorder.track("filter.settings", () => this.filterHost.toJSON()));
        add(recorder.track("sort.host", () => this.sortNames(this.sortHost.sortOrder)));

        add(
            recorder.addActions({
                setValue: (attr, value) => this.setValue(attr as EditableKey, value),
                setTextValue: (attr, text) => this.editable(attr as EditableKey).setTextValue(String(text)),
                executeAction: () => this.executeAction(),
                clearFilters: () => this.clearers.forEach(clear => clear()),
                setOffset: offset => this.query.setOffset(Number(offset)),
                setLimit: limit => this.query.setLimit(limit === null ? Infinity : Number(limit)),
                reload: () => {
                    this.query.reload();
                }
            })
        );

        return disposeAll;
    }

    private editable(key: EditableKey): EditableValue<string | Big> {
        const p = this.gate.props;
        const attrs = { string: p.stringAttr, decimal: p.decimalAttr, enum: p.enumAttr };
        const attr = attrs[key];
        if (!attr) {
            throw new Error(`Unknown attribute "${key}". Known: string, decimal, enum`);
        }
        return attr as EditableValue<string | Big>;
    }

    private setValue(key: EditableKey, value: unknown): void {
        const attr = this.editable(key);
        if (value === null || value === undefined) {
            attr.setValue(undefined);
        } else if (key === "decimal") {
            attr.setValue(new Big(value as string | number));
        } else {
            attr.setValue(String(value));
        }
    }

    private executeAction(): { executed: boolean } {
        const action = this.gate.props.action;
        if (action?.canExecute) {
            action.execute();
            return { executed: true };
        }
        return { executed: false };
    }

    private listJson(list: ListValue | undefined): Record<string, unknown> | null {
        if (!list) {
            return null;
        }
        return {
            status: list.status,
            offset: list.offset,
            limit: list.limit,
            itemCount: list.items?.length,
            hasMoreItems: list.hasMoreItems,
            totalCount: list.totalCount,
            filter: this.describe(list.filter),
            sortOrder: this.sortNames(list.sortOrder as SortInstruction[] | undefined)
        };
    }

    private itemNames(items: ObjectItem[] | undefined): Array<string | null> | null {
        if (!items) {
            return null;
        }
        const nameAttr = this.gate.props.nameAttr;
        return items.map(item => nameAttr.get(item).value ?? null);
    }
}

function editableJson(attr: EditableValue<string | Big>): Record<string, unknown> {
    return {
        status: attr.status,
        value: attr.value,
        displayValue: attr.displayValue,
        readOnly: attr.readOnly,
        validation: attr.validation
    };
}
