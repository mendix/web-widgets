import { Big } from "big.js";
import { EditableValue } from "mendix";
import { comparer, reaction } from "mobx";
import {
    ComputedAtom,
    DerivedPropsGate,
    disposeBatch,
    SetupComponent,
    SetupComponentHost
} from "@mendix/widget-plugin-mobx-kit/main";
import { GridPageControl } from "../interfaces/GridPageControl";

type FeatureGateProps = {
    dynamicPage?: EditableValue<Big>;
    dynamicPageSize?: EditableValue<Big>;
    totalCountValue?: EditableValue<Big>;
    dynamicItemCount?: EditableValue<Big>;
};

export class DynamicPaginationFeature implements SetupComponent {
    id = "DynamicPaginationFeature";
    /** The last page size this feature gave the grid; 0 while the grid has none (initPageSize is 0 then). */
    private appliedPageSize = 0;

    constructor(
        host: SetupComponentHost,
        private config: {
            dynamicPageSizeEnabled: boolean;
            dynamicPageEnabled: boolean;
            isLimitBased: boolean;
            constPageSize: number;
        },
        private dynamicPage: ComputedAtom<number>,
        private dynamicPageSize: ComputedAtom<number>,
        private totalCount: ComputedAtom<number>,
        private currentPage: ComputedAtom<number>,
        private itemCount: ComputedAtom<number>,
        private gate: DerivedPropsGate<FeatureGateProps>,
        private service: GridPageControl
    ) {
        host.add(this);
    }

    setup(): () => void {
        const [add, disposeAll] = disposeBatch();

        if (this.config.dynamicPageSizeEnabled) {
            add(this.syncPageSizeFromAttribute());
            add(this.syncEmptyPageSizeAttribute());
        }

        if (this.config.dynamicPageEnabled) {
            add(this.syncPageFromAttribute());
            add(this.syncCurrentPageToAttribute());
        }

        add(this.syncTotalCountToAttribute());
        add(this.syncItemCountToAttribute());

        return disposeAll;
    }

    /**
     * Syncs dynamicPageSize attribute changes to internal pagination state.
     * Debounces rapid changes and applies initial value immediately during setup.
     */
    private syncPageSizeFromAttribute(): () => void {
        return reaction(
            () => this.dynamicPageSize.get(),
            pageSize => {
                if (pageSize <= 0) return;
                this.applyPageSize(pageSize);
            },
            { name: "[@reaction] syncPageSizeFromAttribute", delay: 250, fireImmediately: true }
        );
    }

    /**
     * Once the dynamicPageSize attribute has loaded without a size, the grid uses its configured page size,
     * so it doesn't stay at page size 0. An empty attribute gets the grid's page size once it is writable.
     * A value of 0 or less is never overwritten.
     */
    private syncEmptyPageSizeAttribute(): () => void {
        return reaction(
            () => {
                const attr = this.gate.props.dynamicPageSize;
                return {
                    loaded: attr !== undefined && attr.status !== "loading",
                    writable: attr?.readOnly === false,
                    empty: attr?.value === undefined,
                    hasSize: attr?.value?.gt(0) === true
                };
            },
            ({ loaded, writable, empty, hasSize }) => {
                if (!loaded || hasSize) return;
                if (this.appliedPageSize <= 0) {
                    this.applyPageSize(this.config.constPageSize);
                }
                const attr = this.gate.props.dynamicPageSize;
                if (empty && writable && attr) {
                    attr.setValue(new Big(this.appliedPageSize));
                }
            },
            { name: "[@reaction] syncEmptyPageSizeAttribute", fireImmediately: true, equals: comparer.structural }
        );
    }

    private applyPageSize(pageSize: number): void {
        this.appliedPageSize = pageSize;
        this.service.setPageSize(pageSize);
    }

    /**
     * Syncs dynamicPage attribute changes to internal pagination state.
     * For limit-based pagination, skips initial sync to avoid conflicting with widget's base limit setup.
     */
    private syncPageFromAttribute(): () => void {
        return reaction(
            () => this.dynamicPage.get(),
            page => {
                if (page < 0) return;
                if (this.config.isLimitBased && page < 1) return;
                this.service.setPage(page);
            },
            {
                name: "[@reaction] syncPageFromAttribute",
                delay: 250,
                fireImmediately: !this.config.isLimitBased
            }
        );
    }

    /**
     * Syncs internal totalCount state to the totalCountValue attribute.
     * Skips sentinel value (-1) when datasource hasn't computed count yet.
     */
    private syncTotalCountToAttribute(): () => void {
        return reaction(
            () => this.totalCount.get(),
            count => {
                if (count < 0) return;
                this.service.setTotalCount(count);
            },
            { name: "[@reaction] syncTotalCountToAttribute", fireImmediately: true }
        );
    }

    /**
     * Syncs internal currentPage state to the dynamicPage attribute.
     * Converts 0-based internal page to 1-based attribute value for offset pagination.
     * Also runs when the attribute becomes writable or empty, so an empty attribute gets the current page.
     * Unless the page changed, it doesn't overwrite a value that syncPageFromAttribute applies.
     */
    private syncCurrentPageToAttribute(): () => void {
        return reaction(
            () => {
                const dynamicPage = this.gate.props.dynamicPage;
                return {
                    page: this.currentPage.get(),
                    writable: dynamicPage?.readOnly === false,
                    empty: dynamicPage?.value === undefined
                };
            },
            ({ page, writable }, prev) => {
                const dynamicPage = this.gate.props.dynamicPage;
                if (!writable || !dynamicPage) return;
                const pageChanged = prev !== undefined && prev.page !== page;
                if (!pageChanged && this.attributeLeads(prev === undefined)) return;
                dynamicPage.setValue(new Big(this.config.isLimitBased ? page : page + 1));
            },
            { name: "[@reaction] syncCurrentPageToAttribute", fireImmediately: true, equals: comparer.structural }
        );
    }

    /** Whether syncPageFromAttribute applies the attribute's current value; mirrors its guards. */
    private attributeLeads(isInitial: boolean): boolean {
        const page = this.dynamicPage.get();
        if (this.config.isLimitBased) return !isInitial && page >= 1;
        return page >= 0;
    }

    /**
     * Syncs internal itemCount state to the dynamicItemCount attribute.
     * Skips sentinel value (-1) when count isn't yet available.
     */
    private syncItemCountToAttribute(): () => void {
        return reaction(
            () => this.itemCount.get(),
            count => {
                if (count < 0) return;
                this.service.setItemCount?.(count);
            },
            { name: "[@reaction] syncItemCountToAttribute", fireImmediately: true }
        );
    }
}
