import { Big } from "big.js";
import type {
    ActionValue,
    EditableValue,
    ListActionValue,
    ListValue,
    ObjectItem,
    SelectionMultiValue,
    SelectionSingleValue
} from "mendix";
import { dynamic, listAttribute, obj } from "@mendix/widget-plugin-test-utils";
import type { DatasourceHarnessContainerProps } from "../typings/DatasourceHarnessProps";

type AttrKey = "dynamicPage" | "dynamicPageSize" | "totalCountValue" | "dynamicItemCount";

export interface RuntimeOptions {
    rows?: number;
    selection?: "None" | "Single" | "Multi";
    attributes?: Partial<Record<AttrKey, number | undefined>>;
    overrides?: Partial<DatasourceHarnessContainerProps>;
}

/**
 * Stands in for the Mendix client: holds the list state, answers the
 * `ListValue`, selection and attribute calls with a new props object
 * (later, as the client does), and ignores calls that change nothing.
 */
export class FakeRuntime {
    readonly rows: ObjectItem[];
    readonly clicks: string[] = [];
    readonly calls: Array<[string, ...unknown[]]> = [];
    private loaded = false;
    private offset = 0;
    private limit = Infinity;
    private withTotal = false;
    private selected: ObjectItem[] = [];
    private attributes: Partial<Record<AttrKey, Big | undefined>> = {};
    private pending?: ReturnType<typeof setTimeout>;
    private current: DatasourceHarnessContainerProps;
    private listeners = new Set<(props: DatasourceHarnessContainerProps) => void>();

    constructor(
        public readonly harnessName: string,
        private options: RuntimeOptions = {}
    ) {
        this.rows = Array.from({ length: options.rows ?? 25 }, (_, i) => obj(`row${i + 1}`));
        for (const [key, value] of Object.entries(options.attributes ?? {})) {
            this.attributes[key as AttrKey] = value === undefined ? undefined : new Big(value);
        }
        this.current = this.build();
    }

    get props(): DatasourceHarnessContainerProps {
        return this.current;
    }

    onProps(listener: (props: DatasourceHarnessContainerProps) => void): void {
        this.listeners.add(listener);
    }

    /** A change from outside the widget, such as a microflow setting the attribute. */
    setAttribute(key: AttrKey, value: number): void {
        this.attributes[key] = new Big(value);
        this.publish();
    }

    private publish(): void {
        clearTimeout(this.pending);
        this.pending = setTimeout(() => {
            this.loaded = true;
            this.current = this.build();
            this.listeners.forEach(listener => listener(this.current));
        }, 0);
    }

    private change<T>(apply: () => T, unchanged: boolean): void {
        if (unchanged) return;
        apply();
        this.publish();
    }

    private build(): DatasourceHarnessContainerProps {
        const items = !this.loaded ? undefined : this.rows.slice(this.offset, this.offset + this.limit);
        const datasource: ListValue = {
            status: (this.loaded ? "available" : "loading") as ListValue["status"],
            offset: this.offset,
            limit: this.limit,
            items,
            totalCount: this.withTotal && this.loaded ? this.rows.length : undefined,
            hasMoreItems: !this.loaded ? undefined : this.offset + this.limit < this.rows.length,
            sortOrder: [],
            filter: undefined,
            setLimit: limit => {
                this.calls.push(["setLimit", limit]);
                const next = limit ?? Infinity;
                this.change(() => (this.limit = next), next === this.limit);
            },
            setOffset: offset => {
                this.calls.push(["setOffset", offset]);
                this.change(() => (this.offset = offset), offset === this.offset);
            },
            requestTotalCount: need => {
                this.calls.push(["requestTotalCount", need]);
                this.change(() => (this.withTotal = need), need === this.withTotal);
            },
            reload: () => {
                this.calls.push(["reload"]);
                this.publish();
            },
            setSortOrder: () => undefined,
            setFilter: () => undefined
        };

        return {
            name: "harness1",
            class: "",
            harnessName: this.harnessName,
            showValues: true,
            datasource,
            refreshInterval: 0,
            itemName: listAttribute(item => `Name ${item.id}`),
            itemAmount: listAttribute(item => new Big(this.rows.indexOf(item) + 1)),
            onClickTrigger: "single",
            onClick: this.onClick(),
            itemSelection: this.selection(),
            autoSelect: false,
            keepSelection: false,
            enableSelectAll: true,
            selectionCounterPosition: "top",
            selectedCountTemplateSingular: dynamic.available("%d row selected"),
            selectedCountTemplatePlural: dynamic.available("%d rows selected"),
            selectAllText: dynamic.available("Select all rows in the data source"),
            selectAllTemplate: dynamic.available("Select all %d rows in the data source"),
            allSelectedText: dynamic.available("All %d rows selected."),
            clearSelectionButtonLabel: dynamic.available("Clear selection"),
            pageSize: 10,
            pagination: "buttons",
            showPagingButtons: "always",
            showNumberOfRows: false,
            ...this.editableAttributes(),
            ...this.options.overrides
        };
    }

    private onClick(): ListActionValue {
        return {
            get: (item: ObjectItem): ActionValue =>
                ({
                    canExecute: true,
                    isExecuting: false,
                    execute: () => this.clicks.push(String(item.id))
                }) as unknown as ActionValue
        } as unknown as ListActionValue;
    }

    private selection(): SelectionSingleValue | SelectionMultiValue | undefined {
        const type = this.options.selection ?? "Multi";
        const sameIds = (next: ObjectItem[]): boolean =>
            next.length === this.selected.length && next.every((item, i) => item.id === this.selected[i].id);
        if (type === "Multi") {
            return {
                type: "Multi",
                selection: this.selected,
                setSelection: (next: ObjectItem[]) => {
                    this.calls.push(["setSelection", next.map(item => item.id)]);
                    this.change(() => (this.selected = next), sameIds(next));
                },
                setKeepSelection: () => undefined
            } as unknown as SelectionMultiValue;
        }
        if (type === "Single") {
            return {
                type: "Single",
                selection: this.selected[0],
                setSelection: (next?: ObjectItem) => {
                    this.calls.push(["setSelection", next?.id]);
                    const list = next ? [next] : [];
                    this.change(() => (this.selected = list), sameIds(list));
                },
                setKeepSelection: () => undefined
            } as unknown as SelectionSingleValue;
        }
        return undefined;
    }

    private editableAttributes(): Partial<Record<AttrKey, EditableValue<Big>>> {
        const result: Partial<Record<AttrKey, EditableValue<Big>>> = {};
        for (const key of Object.keys(this.attributes) as AttrKey[]) {
            const value = this.attributes[key];
            result[key] = {
                status: "available",
                readOnly: false,
                value,
                displayValue: value?.toString() ?? "",
                validation: undefined,
                setValue: (next?: Big) => {
                    this.calls.push(["setValue", key, next?.toNumber()]);
                    const unchanged = next === undefined ? value === undefined : value !== undefined && next.eq(value);
                    this.change(() => (this.attributes[key] = next), unchanged);
                }
            } as unknown as EditableValue<Big>;
        }
        return result;
    }
}
