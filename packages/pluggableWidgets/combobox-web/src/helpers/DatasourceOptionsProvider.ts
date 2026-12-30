import { Big } from "big.js";
import { ListAttributeValue, ListValue, ObjectItem, ValueStatus } from "mendix";
import { FilterCondition } from "mendix/filters";
import { attribute, equals, literal } from "mendix/filters/builders";
import { action, autorun, computed, makeObservable, observable, reaction } from "mobx";
import { DerivedPropsGate, disposeBatch, SetupComponent } from "@mendix/widget-plugin-mobx-kit/main";
import { debounce } from "@mendix/widget-plugin-platform/utils/debounce";
import { BaseOptionsProvider } from "./BaseOptionsProvider";
import { datasourceFilter } from "./datasourceFilter";
import { CaptionsProvider, SortOrder, Status } from "./types";
import { DEFAULT_LIMIT_SIZE } from "./utils";
import { FilterTypeEnum } from "../../typings/ComboboxProps";
import { ComboboxSetupHost } from "../core/ComboboxSetup.service";

/** What a datasource-backed selector exposes to its options provider. */
export interface DatasourceSource {
    ds: ListValue;
    /** The caption attribute, when the datasource can filter on it. */
    captionAttributeId?: ListAttributeValue["id"];
    /** Selected items that stay resolvable even when the loaded page does not hold them. */
    selected?: ObjectItem[];
    /** A read-only control loads no options, at most the selected one for its caption. */
    readOnly: boolean;
    /** The status the datasource limit follows, when it is not the datasource's own: the bound attribute's. */
    limitStatus?: ValueStatus;
}

export interface DatasourceOptionsConfig {
    filterType: FilterTypeEnum;
    lazyLoading: boolean;
    filterInputDebounceInterval: number;
}

/**
 * Options from a `ListValue`. Without lazy loading the whole list is loaded and filtered on the
 * client; with it the list is paged, the search term becomes a debounced datasource filter and
 * a page is requested on demand. The datasource limit and filter are kept in step by `setup`.
 */
export class DatasourceOptionsProvider extends BaseOptionsProvider implements SetupComponent {
    /** The last page the datasource reported; a reload keeps showing it until the next one arrives. */
    private lastPage: ObjectItem[] = [];
    /** The datasource a page was requested on; the request is pending until new props replace it. */
    private loadRequestedOn?: ListValue = undefined;
    /** The datasource is narrowed to the bound value by `loadSelectedValue`, not to a page. */
    private selectedValueLookup = false;
    /** Lazy loading: the datasource filter the first page was requested for. */
    private firstPageFor?: { filter: ListValue["filter"] } = undefined;
    private readonly setFilter: (condition: FilterCondition | undefined) => void;
    private readonly abortFilter: () => void;

    constructor(
        private readonly host: ComboboxSetupHost,
        private readonly source: DerivedPropsGate<DatasourceSource>,
        caption: Pick<CaptionsProvider, "get">,
        private readonly config: DatasourceOptionsConfig
    ) {
        super(caption, config.filterType);
        [this.setFilter, this.abortFilter] = debounce(
            (condition: FilterCondition | undefined) => this.ds.setFilter(condition),
            config.filterInputDebounceInterval
        );
        makeObservable<this, "lastPage" | "page" | "byId" | "loadRequestedOn" | "selectedValueLookup" | "wantedLimit">(
            this,
            {
                lastPage: observable.ref,
                page: computed,
                byId: computed,
                ids: computed,
                loadRequestedOn: observable.ref,
                selectedValueLookup: observable,
                status: computed,
                hasMore: computed,
                isLoading: computed,
                sortOrder: computed,
                datasourceFilter: computed,
                wantedLimit: computed,
                loadMore: action,
                requestFirstPage: action,
                loadSelectedValue: action
            }
        );
        host.add(this);
    }

    /** A plain getter on purpose: a Mendix value behind a computed would hide an in-place change. */
    private get ds(): ListValue {
        return this.source.props.ds;
    }

    /** The loaded page. A datasource mid-reload reports no items; the previous page stays until the new one arrives. */
    private get page(): ObjectItem[] {
        const { ds } = this;
        return ds.items ?? (ds.status === "loading" ? this.lastPage : []);
    }

    /**
     * Lazy loading: the first page is requested once per datasource filter, and again once the
     * datasource dropped it: read-only and unavailable states set its limit to 0.
     */
    private get firstPageRequested(): boolean {
        const requested = this.firstPageFor;
        return (
            requested !== undefined &&
            !this.selectedValueLookup &&
            requested.filter === this.ds.filter &&
            this.ds.limit > 0
        );
    }

    private get byId(): Map<string, ObjectItem> {
        const map = new Map(this.page.map(item => [item.id, item]));
        for (const item of this.source.props.selected ?? []) {
            if (!map.has(item.id)) {
                map.set(item.id, item);
            }
        }
        return map;
    }

    get ids(): string[] {
        return this.page.map(item => item.id);
    }

    /** The object behind an option id, or a selected one outside the page. */
    item(id: string | null): ObjectItem | undefined {
        return id === null ? undefined : this.byId.get(id);
    }

    get status(): Status {
        return this.ds.status;
    }

    get hasMore(): boolean {
        return this.ds.hasMoreItems ?? false;
    }

    get isLoading(): boolean {
        return this.config.lazyLoading && (this.ds.status === "loading" || this.loadRequestedOn === this.ds);
    }

    /** Undefined when the datasource has no sort order. */
    get sortOrder(): SortOrder | undefined {
        return this.ds.sortOrder[0]?.[1];
    }

    get datasourceFilter(): ListValue["filter"] {
        return this.ds.filter;
    }

    /** Lazy loading: the datasource filters, so the page is listed as it is. */
    getAll(): string[] {
        return this.config.lazyLoading ? this.ids : this.filtered;
    }

    /** Lazy loading: requests the first page unless it was already requested for this filter. */
    requestFirstPage(): void {
        if (this.config.lazyLoading && !this.firstPageRequested) {
            this.firstPageFor = { filter: this.ds.filter };
            this.loadMore();
        }
    }

    loadMore(): void {
        const { ds } = this;
        if (this.selectedValueLookup) {
            this.abortFilter();
            ds.setFilter(undefined);
            this.endLookup();
        } else if (ds.hasMoreItems) {
            ds.setLimit(ds.limit + DEFAULT_LIMIT_SIZE);
            if (this.config.lazyLoading) {
                this.loadRequestedOn = ds;
            }
        }
    }

    /**
     * The bound-value lookup holds a single item and reports no more items, so whatever ends it, a
     * search or a page request, also asks for a full first page.
     */
    private endLookup(): void {
        if (this.selectedValueLookup) {
            this.selectedValueLookup = false;
            this.ds.setLimit(DEFAULT_LIMIT_SIZE);
            this.loadRequestedOn = this.ds;
        }
    }

    /**
     * Fetches a bound value that is not in the loaded page by itself, so its caption can show. Only
     * lazy loading and read-only controls leave it out; any other control loads the whole list.
     */
    loadSelectedValue(value: string | Big, attributeId: ListAttributeValue["id"]): void {
        if (this.config.lazyLoading || this.source.props.readOnly) {
            this.selectedValueLookup = true;
            // The client freezes a filter's values, and a frozen number breaks the bound attribute's validation.
            const operand = value instanceof Big ? new Big(value) : value;
            this.setFilter(equals(attribute(attributeId), literal(operand)));
            this.ds.setLimit(1);
        }
    }

    /**
     * The datasource limit the widget wants: nothing while unavailable, at most the looked-up
     * selected item while read-only, the current page while lazy loading (its first page is
     * requested by the Core on open), no limit otherwise.
     */
    private get wantedLimit(): number | undefined {
        const { ds } = this;
        const { lazyLoading } = this.config;
        const status = this.source.props.limitStatus ?? ds.status;
        if (status === "available" && this.source.props.readOnly && this.selectedValueLookup) {
            return 1;
        }
        if (status !== "available" || this.source.props.readOnly) {
            if (status === "loading" && lazyLoading) {
                return ds.limit === Infinity || !ds.limit ? 0 : ds.limit;
            }
            return 0;
        }
        return lazyLoading ? ds.limit : undefined;
    }

    setup(): () => void {
        const [add, disposeAll] = disposeBatch();
        add(
            autorun(
                () => {
                    const limit = this.wantedLimit;
                    if (limit !== this.ds.limit) {
                        this.ds.setLimit(limit);
                    }
                },
                { scheduler: this.host.schedule }
            )
        );
        add(
            reaction(
                () => this.searchTerm,
                term => {
                    const { captionAttributeId } = this.source.props;
                    if (this.config.lazyLoading && captionAttributeId) {
                        this.endLookup();
                        this.setFilter(
                            term === "" ? undefined : datasourceFilter(this.config.filterType, term, captionAttributeId)
                        );
                    }
                },
                { scheduler: this.host.schedule }
            )
        );
        add(
            reaction(
                () => [this.ds.items, this.ds.status] as const,
                ([items, status]) => {
                    if (items) {
                        this.lastPage = items;
                    } else if (status !== "loading") {
                        this.lastPage = [];
                    }
                },
                { fireImmediately: true }
            )
        );
        add(
            reaction(
                () => this.source.props.readOnly,
                readOnly => {
                    // Without lazy loading an editable control loads the whole list, so nothing else ends the lookup.
                    if (!readOnly && !this.config.lazyLoading && this.selectedValueLookup) {
                        this.selectedValueLookup = false;
                        this.abortFilter();
                        this.ds.setFilter(undefined);
                    }
                },
                { scheduler: this.host.schedule }
            )
        );
        add(this.abortFilter);
        return disposeAll;
    }
}
