import type { ObjectItem } from "mendix";
import {
    hasMoreItemsAtom,
    isAllItemsPresentAtom,
    itemCountAtom,
    limitAtom,
    offsetAtom,
    totalCountAtom
} from "@mendix/widget-plugin-grid/core/models/datasource.model";
import { emptyStateWidgetsAtom } from "@mendix/widget-plugin-grid/core/models/empty-state.model";
import {
    isAllItemsSelectedAtom,
    isCurrentPageSelectedAtom,
    selectedCountMultiAtom,
    selectionCounterTextsStore
} from "@mendix/widget-plugin-grid/core/models/selection.model";
import {
    createClickActionHelper,
    createSelectionHelper,
    DatasourceService,
    ProgressService,
    SelectActionsProvider,
    SelectAllService
} from "@mendix/widget-plugin-grid/main";
import {
    createSetPageAction,
    createSetPageSizeAction,
    currentPageAtom,
    dynamicPageAtom,
    dynamicPageSizeAtom,
    DynamicPaginationFeature,
    PageControlService,
    PageSizeStore,
    pageSizeAtom,
    PaginationViewModel
} from "@mendix/widget-plugin-grid/pagination/main";
import { SelectAllFeature } from "@mendix/widget-plugin-grid/select-all/select-all.feature";
import { selectAllEmitter, selectAllTextsStore } from "@mendix/widget-plugin-grid/select-all/select-all.model";
import { SelectAllBarStore } from "@mendix/widget-plugin-grid/select-all/SelectAllBar.store";
import { SelectionCounterViewModel } from "@mendix/widget-plugin-grid/selection-counter/SelectionCounter.viewModel-atoms";
import { GateProvider, MappedGate, SetupHost } from "@mendix/widget-plugin-mobx-kit/main";
import { harnessConfig, paginationConfig } from "./configs";
import type { DatasourceHarnessContainerProps } from "../../typings/DatasourceHarnessProps";
import type { AtomReaders, HarnessActions } from "../harness/recorder";

type Props = DatasourceHarnessContainerProps;

class HarnessSetupHost extends SetupHost {}

/**
 * Mirrors datagrid-web's `MainGateProvider`: props stop reaching the main gate
 * while "select all" runs, so the grid does not render every page it fetches.
 */
class MainGateProvider extends GateProvider<Props> {
    readonly selectAllProgress = new ProgressService();

    setProps(props: Props): void {
        if (this.selectAllProgress.inProgress) return;
        super.setProps(props);
    }
}

export interface HarnessModel {
    host: SetupHost;
    setProps(props: Props): void;
    atoms: AtomReaders;
    actions: HarnessActions;
}

/**
 * Builds the data grid models the way datagrid-web's containers wire them
 * (Root.container, Datagrid.container, SelectAllModule.container and the
 * datasource, pagination, selection and row-interaction binding groups),
 * in the same order, so setup runs in the same order too.
 */
export function createHarnessModel(props: Props): HarnessModel {
    const host = new HarnessSetupHost();
    const config = harnessConfig(props);
    const pgConfig = paginationConfig(props);

    const mainProvider = new MainGateProvider(props);
    const mainGate = mainProvider.gate;

    const itemCount = itemCountAtom(mainGate);
    const totalCount = totalCountAtom(mainGate);
    const offset = offsetAtom(mainGate);
    const limit = limitAtom(mainGate);
    const hasMoreItems = hasMoreItemsAtom(mainGate);
    const isAllItemsPresent = isAllItemsPresentAtom(offset, hasMoreItems);
    const selectedCount = selectedCountMultiAtom(mainGate);
    const isAllItemsSelected = isAllItemsSelectedAtom(selectedCount, itemCount, totalCount, isAllItemsPresent);
    const isCurrentPageSelected = isCurrentPageSelectedAtom(mainGate);
    const counterTexts = selectionCounterTextsStore(mainGate, selectedCount);
    const emptyState = emptyStateWidgetsAtom(mainGate, itemCount);
    const pageSizeStore = new PageSizeStore(pgConfig.initPageSize);

    // SelectAllModule: its own gate, which "select all" does not block, and its own query service.
    const saProvider = new GateProvider<Props>(props);
    const saGate = saProvider.gate;
    const saEmitter = selectAllEmitter();
    const saBarStore = new SelectAllBarStore();
    const saQuery = new DatasourceService(host, saGate, config.refreshIntervalMs);
    const selectAllService = new SelectAllService(saGate, saQuery, saEmitter);
    const selectAllTexts = selectAllTextsStore(saGate, selectedCount, counterTexts, totalCount, isAllItemsSelected);
    if (config.enableSelectAll) {
        new SelectAllFeature(
            host,
            saEmitter,
            selectAllService,
            saBarStore,
            mainProvider.selectAllProgress,
            isCurrentPageSelected,
            isAllItemsSelected
        );
    }

    // Datagrid container: datasource group.
    const query = new DatasourceService(host, mainGate, config.refreshIntervalMs);

    // Pagination group.
    const pageSize = pageSizeAtom(pageSizeStore);
    const currentPage = currentPageAtom(query, pageSize, pgConfig);
    const dynamicPage = dynamicPageAtom(mainGate, pgConfig);
    const dynamicPageSize = dynamicPageSizeAtom(mainGate);
    const setPageAction = createSetPageAction(query, pgConfig, currentPage, pageSize);
    const setPageSizeAction = createSetPageSizeAction(query, pgConfig, currentPage, pageSizeStore, setPageAction);
    const pageControl = new PageControlService(mainGate, setPageSizeAction, setPageAction);
    const paginationVM = new PaginationViewModel(pgConfig, query, currentPage, pageSize, setPageAction);
    query.requestTotalCount(pgConfig.requestTotalCount);
    query.setBaseLimit(pgConfig.initPageSize);
    new DynamicPaginationFeature(
        host,
        pgConfig,
        dynamicPage,
        dynamicPageSize,
        totalCount,
        currentPage,
        itemCount,
        mainGate,
        pageControl
    );

    // Selection group.
    const selectionGate = new MappedGate(mainGate, (p: Props) => ({
        selection: p.itemSelection,
        datasource: p.datasource,
        onSelectionChange: p.onSelectionChange
    }));
    const selectionHelper = props.itemSelection ? createSelectionHelper(host, selectionGate, config) : null;
    const counterVM = new SelectionCounterViewModel(selectedCount, counterTexts, {
        position: props.selectionCounterPosition
    });
    const selectActions = new SelectActionsProvider(config.selectionType, selectionHelper);

    // Row interaction group.
    const clickHelper = createClickActionHelper(host, mainGate);

    const ids = (items: ObjectItem[] | undefined): string[] | undefined => items?.map(item => String(item.id));
    const attrValue = (key: "dynamicPage" | "dynamicPageSize" | "totalCountValue" | "dynamicItemCount") => () => {
        const attr = mainGate.props[key];
        return attr ? { status: attr.status, readOnly: attr.readOnly, value: attr.value?.toNumber() } : undefined;
    };

    const atoms: AtomReaders = {
        "ds.status": () => mainGate.props.datasource.status,
        "ds.items": () => ids(mainGate.props.datasource.items),
        "ds.rows": () => {
            const { itemName, itemAmount, datasource } = mainGate.props;
            return datasource.items?.map(item => ({
                id: String(item.id),
                name: itemName?.get(item).value,
                amount: itemAmount?.get(item).value?.toNumber()
            }));
        },
        itemCount: () => itemCount.get(),
        totalCount: () => totalCount.get(),
        offset: () => offset.get(),
        limit: () => limit.get(),
        hasMoreItems: () => hasMoreItems.get(),
        isAllItemsPresent: () => isAllItemsPresent.get(),
        emptyState: () => emptyState.get() !== null,

        "query.isFirstLoad": () => query.isFirstLoad,
        "query.isRefreshing": () => query.isRefreshing,
        "query.isFetchingNextBatch": () => query.isFetchingNextBatch,
        "query.isSilentRefresh": () => query.isSilentRefresh,

        "selection.ids": () => {
            const selection = mainGate.props.itemSelection;
            if (!selection) return undefined;
            if (selection.type === "Multi") return ids(selection.selection);
            return selection.selection ? [String(selection.selection.id)] : [];
        },
        selectedCount: () => selectedCount.get(),
        isAllItemsSelected: () => isAllItemsSelected.get(),
        isCurrentPageSelected: () => isCurrentPageSelected.get(),
        selectionStatus: () => (selectionHelper?.type === "Multi" ? selectionHelper.selectionStatus : undefined),
        "counter.selectedCountText": () => counterTexts.selectedCountText,
        "counter.clearSelectionButtonLabel": () => counterTexts.clearSelectionButtonLabel,
        "counter.isTopCounterVisible": () => counterVM.isTopCounterVisible,
        "counter.isBottomCounterVisible": () => counterVM.isBottomCounterVisible,

        "selectAll.selectAllLabel": () => selectAllTexts.selectAllLabel,
        "selectAll.selectionStatus": () => selectAllTexts.selectionStatus,
        "selectAll.canExecute": () => selectAllService.canExecute,
        "selectAll.barVisible": () => saBarStore.visible,
        "selectAll.pending": () => saBarStore.pending,
        "selectAll.clearBtnVisible": () => saBarStore.clearBtnVisible,
        "selectAll.progress": () => {
            const progress = mainProvider.selectAllProgress;
            return { inProgress: progress.inProgress, loaded: progress.loaded, total: progress.total };
        },

        pageSize: () => pageSize.get(),
        currentPage: () => currentPage.get(),
        dynamicPage: () => dynamicPage.get(),
        dynamicPageSize: () => dynamicPageSize.get(),
        "pagination.visible": () => paginationVM.paginationVisible,
        "attr.dynamicPage": attrValue("dynamicPage"),
        "attr.dynamicPageSize": attrValue("dynamicPageSize"),
        "attr.totalCountValue": attrValue("totalCountValue"),
        "attr.dynamicItemCount": attrValue("dynamicItemCount")
    };

    const findItem = (id: unknown): ObjectItem => {
        const item = mainGate.props.datasource.items?.find(i => i.id === id);
        if (!item) {
            throw new Error(`No item with id "${String(id)}" in the loaded items`);
        }
        return item;
    };
    const num = (value: unknown): number => Number(value);

    const actions: HarnessActions = {
        setLimit: n => query.setLimit(num(n)),
        setOffset: n => query.setOffset(num(n)),
        setPage: n => setPageAction(num(n)),
        setPageSize: n => pageControl.setPageSize(num(n)),
        requestTotalCount: need => query.requestTotalCount(Boolean(need)),
        reload: () => query.reload(),
        backgroundRefresh: () => query.backgroundRefresh(),
        fetchPage: async params => {
            const { limit, offset } = params as { limit: number; offset: number };
            return ids(await query.fetchPage({ limit, offset }));
        },
        select: (id, shiftKey, toggleMode) =>
            selectActions.select(findItem(id), Boolean(shiftKey), Boolean(toggleMode)),
        selectPage: () => selectActions.selectPage(),
        clearSelection: () => selectActions.clearSelection(),
        selectAll: () => saEmitter.emit("startSelecting"),
        abortSelectAll: () => saEmitter.emit("abort"),
        clearAll: () => saEmitter.emit("clear"),
        executeClick: id => {
            const item = findItem(id);
            const action = mainGate.props.onClick?.get(item);
            const before = {
                clickTrigger: clickHelper.clickTrigger,
                canExecute: action?.canExecute,
                isExecuting: action?.isExecuting
            };
            clickHelper.onExecuteAction(item);
            return before;
        }
    };

    return {
        host,
        setProps(next) {
            mainProvider.setProps(next);
            saProvider.setProps(next);
        },
        atoms,
        actions
    };
}
