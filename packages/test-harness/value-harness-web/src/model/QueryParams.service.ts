import { FilterCondition } from "mendix/filters";
import { reaction } from "mobx";
import { QueryService } from "@mendix/widget-plugin-grid/main";
import { disposeBatch, SetupComponent, SetupComponentHost } from "@mendix/widget-plugin-mobx-kit/main";
import { SortInstruction } from "@mendix/widget-plugin-sorting/types/store";

interface ObservableFilterStore {
    filter: FilterCondition | undefined;
}

interface ObservableSortStore {
    sortOrder: SortInstruction[] | undefined;
}

/** Same reactions as Gallery's QueryParamsService (gallery-web/src/model/services), which is not in a shared package. */
export class QueryParamsService implements SetupComponent {
    constructor(
        host: SetupComponentHost,
        private query: QueryService,
        private filters: ObservableFilterStore,
        private sort: ObservableSortStore
    ) {
        host.add(this);
    }

    setup(): () => void {
        const [add, disposeAll] = disposeBatch();
        add(
            reaction(
                () => this.sort.sortOrder,
                sortOrder => this.applySortOrder(sortOrder),
                { fireImmediately: true }
            )
        );
        add(
            reaction(
                () => this.filters.filter,
                filter => this.query.setFilter(filter),
                { fireImmediately: true }
            )
        );
        return disposeAll;
    }

    private applySortOrder(sortOrder: SortInstruction[] | undefined): void {
        try {
            this.query.setSortOrder(sortOrder);
        } catch (error) {
            console.warn("ValueHarness: sort order rejected by the data source, falling back to default.", error);
            this.query.setSortOrder(undefined);
        }
    }
}
