import { Dispatch, Fragment, HTMLAttributes, ReactElement, SetStateAction } from "react";
import ControlIcon from "../internal/ControlIcon.js";
import { SystemTextDefaults, SystemTexts } from "../system-texts/system-texts.model.js";

// copied from DatagridProps.d.ts
type PaginationEnum = "buttons" | "virtualScrolling" | "loadMore";
type ShowPagingButtonsEnum = "always" | "auto" | "hide";

export interface PaginationProps {
    canNextPage: boolean;
    canPreviousPage: boolean;
    gotoPage: (page: number) => void;
    nextPage: () => void;
    numberOfItems?: number;
    page: number;
    pageSize: number;
    previousPage: () => void;
    setPaginationIndex?: Dispatch<SetStateAction<number>>;
    showPagingButtons?: ShowPagingButtonsEnum;
    pagination: PaginationEnum;
    texts: SystemTexts<PaginationTranslations>;
}

/** System texts that a widget must declare to render `Pagination`. */
export interface PaginationTranslations {
    paginationAriaLabel: [];
    firstPageAriaLabel: [];
    previousPageAriaLabel: [];
    nextPageAriaLabel: [];
    lastPageAriaLabel: [];
    pagingStatusRangeWithTotal: [params: [firstItem: string, lastItem: string, totalItems: string]];
    pagingStatusRange: [params: [firstItem: string, lastItem: string]];
    pagingStatusCountWithTotal: [params: [itemCount: string, totalItems: string]];
    pagingStatusAriaLabel: [params: [status: string]];
}

/** The en_US translations of `PaginationTranslations`, as widgets declare them in their XML. */
export const paginationTextDefaults: SystemTextDefaults<PaginationTranslations> = {
    paginationAriaLabel: "Pagination",
    firstPageAriaLabel: "Go to first page",
    previousPageAriaLabel: "Go to previous page",
    nextPageAriaLabel: "Go to next page",
    lastPageAriaLabel: "Go to last page",
    pagingStatusRangeWithTotal: "{1} to {2} of {3}",
    pagingStatusRange: "{1} to {2}",
    pagingStatusCountWithTotal: "{1} of {2}",
    pagingStatusAriaLabel: "Currently showing {1}"
};

export function Pagination(props: PaginationProps): ReactElement | null {
    const numberOfPages =
        props.numberOfItems !== undefined ? Math.ceil(props.numberOfItems / props.pageSize) : undefined;
    const lastPage = numberOfPages !== undefined ? numberOfPages - 1 : 0;
    const hasLastPage = numberOfPages !== undefined;
    const showControls = props.pagination === "buttons";
    const initialItem = props.numberOfItems === 0 ? 0 : showControls ? props.page * props.pageSize + 1 : 1;
    const lastItem = showControls
        ? getLastItem(props.canNextPage, props.numberOfItems, props.page, props.pageSize)
        : props.page * props.pageSize > (props.numberOfItems ?? 0)
          ? (props.numberOfItems ?? 0)
          : props.page * props.pageSize;
    const setPageIndex = (page: number): void => {
        if (props.setPaginationIndex) {
            props.setPaginationIndex(page);
        }
    };

    if (props.numberOfItems === 0 && props.showPagingButtons !== "always") {
        return null;
    }

    const { texts } = props;
    const totalItems = hasLastPage ? (props.numberOfItems ?? (numberOfPages ?? 1) * props.pageSize) : undefined;
    const pagingStatus = getPagingStatus(texts, showControls, initialItem, lastItem, totalItems);

    return (
        <div aria-label={texts.translate("paginationAriaLabel")} className="pagination-bar">
            {showControls && (
                <Fragment>
                    <button
                        className="btn pagination-button"
                        disabled={props.page === 0}
                        {...getEvents(() => {
                            props.gotoPage(0);
                            setPageIndex(0);
                        })}
                        aria-label={texts.translate("firstPageAriaLabel")}
                    >
                        <ControlIcon direction="step-backward" />
                    </button>
                    <button
                        className="btn pagination-button"
                        disabled={!props.canPreviousPage}
                        {...getEvents(() => {
                            props.previousPage();
                            setPageIndex(props.page - 1);
                        })}
                        aria-label={texts.translate("previousPageAriaLabel")}
                    >
                        <ControlIcon direction="backward" />
                    </button>
                </Fragment>
            )}
            <span className="sr-only sr-only-focusable">
                {texts.translate("pagingStatusAriaLabel", [pagingStatus])}
            </span>
            <div aria-hidden className="paging-status">
                {pagingStatus}
            </div>
            {showControls && (
                <Fragment>
                    <button
                        aria-label={texts.translate("nextPageAriaLabel")}
                        className="btn pagination-button"
                        disabled={!props.canNextPage}
                        {...getEvents(() => {
                            props.nextPage();
                            setPageIndex(props.page + 1);
                        })}
                    >
                        <ControlIcon direction="forward" />
                    </button>
                    {hasLastPage && (
                        <button
                            aria-label={texts.translate("lastPageAriaLabel")}
                            className="btn pagination-button"
                            disabled={props.page === lastPage || props.numberOfItems === 0}
                            {...getEvents(() => {
                                props.gotoPage(lastPage);
                                setPageIndex(lastPage);
                            })}
                        >
                            <ControlIcon direction="step-forward" />
                        </button>
                    )}
                </Fragment>
            )}
        </div>
    );
}

function getPagingStatus(
    texts: SystemTexts<PaginationTranslations>,
    showRange: boolean,
    firstItem: number,
    lastItem: number,
    totalItems: number | undefined
): string {
    const [first, last] = [String(firstItem), String(lastItem)];
    if (totalItems === undefined) {
        return showRange ? texts.translate("pagingStatusRange", [first, last]) : last;
    }
    const total = String(totalItems);
    return showRange
        ? texts.translate("pagingStatusRangeWithTotal", [first, last, total])
        : texts.translate("pagingStatusCountWithTotal", [last, total]);
}

function getEvents(action: () => void): Partial<HTMLAttributes<HTMLButtonElement>> {
    return {
        onClick: action,
        onKeyDown: e => {
            if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                action();
            }
        }
    };
}

function getLastItem(canNextPage: boolean, numberOfItems: number | undefined, page: number, pageSize: number): number {
    return canNextPage || !numberOfItems
        ? numberOfItems === 0
            ? numberOfItems
            : (page + 1) * pageSize
        : numberOfItems;
}
