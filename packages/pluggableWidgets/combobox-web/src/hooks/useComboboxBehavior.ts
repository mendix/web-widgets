import {
    useCombobox,
    UseComboboxState,
    UseComboboxStateChange,
    UseComboboxStateChangeOptions,
    useMultipleSelection
} from "downshift";
import {
    FocusEvent,
    HTMLAttributes,
    InputHTMLAttributes,
    KeyboardEvent,
    MouseEvent,
    Ref,
    useCallback,
    useEffect,
    useMemo,
    useRef
} from "react";
import { useInfiniteControl } from "@mendix/widget-plugin-grid/components/InfiniteBody";
import { ComboboxSnapshot } from "../core/ComboboxSnapshot";
import { getInputLabel } from "../helpers/utils";

/**
 * DOM attributes and handlers for the interactive parts of a combobox View. Every getter is a
 * function of the snapshot; the View spreads the result on whichever element plays that part.
 */
export interface ComboboxBehavior {
    isOpen: boolean;
    /** Index into the snapshot's `options`, or -1. */
    highlightedIndex: number;
    /** Enter and leave detection on the outermost element, through `relatedTarget`. */
    getRootProps(): { onFocus(e: FocusEvent): void; onBlur(e: FocusEvent): void };
    getInputProps(): InputHTMLAttributes<HTMLInputElement> & { ref: Ref<HTMLInputElement> };
    /** Props for the element that toggles the menu; downshift also returns its ARIA attributes. */
    getToggleProps(): { id?: string; onClick?(e: MouseEvent): void } & Record<string, unknown>;
    getMenuProps(): HTMLAttributes<HTMLUListElement> & Record<string, unknown>;
    getOptionProps(index: number): HTMLAttributes<HTMLLIElement> & Record<string, unknown>;
    getChipProps(index: number): HTMLAttributes<HTMLDivElement> & { ref: Ref<HTMLDivElement> };
    getChipRemoveProps(index: number): { role: "button"; "aria-label": string; onClick(e: MouseEvent): void };
    getClearProps(): { tabIndex?: number; "aria-label": string; onClick(e: MouseEvent): void };
    getSelectAllProps(): {
        id: string;
        "aria-label": string;
        checked: "all" | "some" | "none";
        disabled: boolean;
        onChange(): void;
    };
}

/**
 * Whether a key press in the filter input may be redirected to the selected items (chips)
 * instead of being handled as text editing.
 *
 * Mirrors downshift's own `isKeyDownOperationPermitted` (downshift 7.6.2,
 * dist/downshift.cjs.js), which gates its dropdown key handlers but is not exported.
 * Keeping the same rule here stops the widget and the library from disagreeing about
 * whether a key belongs to the text field or to the chip list.
 *
 * Re-check this against downshift's implementation when upgrading downshift.
 */
function isChipNavigationPermitted(event: KeyboardEvent): boolean {
    if (event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) {
        return false;
    }

    const element = event.target;

    // Text still present and the caret is either not at the start or is highlighting a
    // range (e.g. after select-all) -> the key belongs to the text field.
    return !(
        element instanceof HTMLInputElement &&
        element.value !== "" &&
        (element.selectionStart !== 0 || element.selectionEnd !== 0)
    );
}

function stopPropagation(e: MouseEvent): void {
    e.stopPropagation();
}

/** The menu list must not take focus from the input, and a click inside must not close it. */
function preventMenuClose(e: MouseEvent): void {
    e.preventDefault();
    e.stopPropagation();
}

/**
 * Keyboard handling and ARIA for the Atlas View, built on downshift. Downshift owns the open
 * flag, the input text and the highlight; the selection is controlled from the snapshot. Typed
 * text, a cleared input and an opening menu are reported to the Core. The key handling and the
 * accumulated fixes of the former downshift hooks survive here unchanged.
 */
export function useComboboxBehavior(snapshot: ComboboxSnapshot): ComboboxBehavior {
    const multi = snapshot.mode === "multi";
    const inputRef = useRef<HTMLInputElement>(null);
    /** Chip DOM nodes by index, so focus can be restored after a chip is removed. */
    const chipNodesRef = useRef<Array<HTMLDivElement | null>>([]);
    /** Index of the chip a Backspace/Delete press is about to remove, or null. */
    const chipToRefocusRef = useRef<number | null>(null);

    const ids = useMemo(() => snapshot.options.map(option => option.id), [snapshot.options]);
    const captions = useMemo(() => {
        const map = new Map<string, string>();
        for (const option of [
            ...snapshot.options,
            ...snapshot.chips,
            ...(snapshot.selected ? [snapshot.selected] : [])
        ]) {
            map.set(option.id, option.caption);
        }
        return map;
    }, [snapshot.options, snapshot.chips, snapshot.selected]);
    const { t, toggleItem, select, deselect, clear, selectAll, search, resetSearch, requestOptions, enter, leave } =
        snapshot;
    const captionOf = useCallback(
        (id: string | null): string => (id === null ? t("emptyOption") : (captions.get(id) ?? "")),
        [captions, t]
    );
    const selectedIds = useMemo<string[]>(
        () => (multi && Array.isArray(snapshot.value) ? [...snapshot.value] : []),
        [multi, snapshot.value]
    );

    const {
        getSelectedItemProps,
        getDropdownProps,
        removeSelectedItem,
        setActiveIndex,
        selectedItems,
        setSelectedItems
    } = useMultipleSelection<string>({
        selectedItems: selectedIds,
        itemToString: captionOf,
        getA11yRemovalMessage(options) {
            return `${options.itemToString(options.removedSelectedItem)} has been removed.`;
        },
        onSelectedItemsChange({ selectedItems: next = [] }) {
            for (const id of selectedIds) {
                if (!next.includes(id)) {
                    deselect(id);
                }
            }
            for (const id of next) {
                if (!selectedIds.includes(id)) {
                    select(id);
                }
            }
        },
        onStateChange({ selectedItems: next, type, activeIndex }) {
            switch (type) {
                case useMultipleSelection.stateChangeTypes.SelectedItemKeyDownBackspace:
                case useMultipleSelection.stateChangeTypes.SelectedItemKeyDownDelete:
                    if (activeIndex === -1) {
                        inputRef.current?.focus();
                    }
                    setSelectedItems(next!);
                    break;
                case useMultipleSelection.stateChangeTypes.DropdownKeyDownBackspace:
                case useMultipleSelection.stateChangeTypes.FunctionRemoveSelectedItem:
                    setSelectedItems(next!);
                    break;
                case useMultipleSelection.stateChangeTypes.SelectedItemKeyDownNavigationNext:
                    if (activeIndex === -1) {
                        inputRef.current?.focus();
                    }
                    break;
                default:
                    break;
            }
        }
    });

    const stateReducer = useCallback(
        (
            state: UseComboboxState<string>,
            { changes, type }: UseComboboxStateChangeOptions<string>
        ): Partial<UseComboboxState<string>> => {
            if (multi) {
                switch (type) {
                    case useCombobox.stateChangeTypes.ControlledPropUpdatedSelectedItem:
                        return { ...changes, inputValue: state.inputValue };
                    case useCombobox.stateChangeTypes.InputFocus:
                        return { ...changes, isOpen: state.isOpen };
                    case useCombobox.stateChangeTypes.InputKeyDownEnter:
                    case useCombobox.stateChangeTypes.ItemClick:
                        return {
                            ...changes,
                            ...(changes.selectedItem && {
                                isOpen: true,
                                inputValue: "",
                                highlightedIndex: ids.indexOf(changes.selectedItem)
                            })
                        };
                    case useCombobox.stateChangeTypes.InputKeyDownEscape:
                    case useCombobox.stateChangeTypes.FunctionCloseMenu:
                        return {
                            ...changes,
                            ...(changes.selectedItem && {
                                isOpen: false,
                                inputValue: "",
                                highlightedIndex: ids.indexOf(changes.selectedItem)
                            })
                        };
                    case useCombobox.stateChangeTypes.InputBlur:
                        return { ...state, highlightedIndex: -1 };
                    default:
                        return changes;
                }
            }
            switch (type) {
                // clear input when user toggles (closes) dropdown; when item is selected, downshift
                // fills in input automatically, prevent that.
                case useCombobox.stateChangeTypes.ToggleButtonClick:
                case useCombobox.stateChangeTypes.FunctionSelectItem:
                case useCombobox.stateChangeTypes.ItemClick:
                case useCombobox.stateChangeTypes.InputKeyDownEnter:
                    return { ...changes, inputValue: "" };
                // When the pointer leaves the closing menu in the same render that brings the picked value, downshift reports
                // that value again after the first typed letter. Clearing the input here would erase the letter.
                case useCombobox.stateChangeTypes.ControlledPropUpdatedSelectedItem:
                    return { ...changes, inputValue: state.inputValue };
                case useCombobox.stateChangeTypes.InputFocus:
                    return {
                        ...changes,
                        isOpen: state.isOpen,
                        inputValue: "",
                        highlightedIndex: changes.selectedItem ? -1 : 0
                    };
                // clear input when user want to close the popup with escape (or it was closed programmatically)
                case useCombobox.stateChangeTypes.InputKeyDownEscape:
                case useCombobox.stateChangeTypes.FunctionCloseMenu:
                    return { ...changes, selectedItem: state.selectedItem, isOpen: false, inputValue: "" };
                case useCombobox.stateChangeTypes.InputBlur:
                    return state;
                default:
                    return { ...changes };
            }
        },
        [multi, ids]
    );

    const {
        isOpen,
        highlightedIndex,
        getInputProps,
        getToggleButtonProps,
        getMenuProps,
        getItemProps,
        selectItem,
        reset,
        closeMenu,
        setInputValue
    } = useCombobox<string>({
        items: ids,
        itemToString: captionOf,
        inputId: snapshot.id,
        labelId: `${snapshot.id}-label`,
        selectedItem: multi ? null : (snapshot.value as string | null),
        // selectedItem is always null here, so after a pick downshift queues an update that resets it. React 19 can
        // batch that update with the next click, and downshift then reports only the update: the click is lost.
        ...(multi && { selectedItemChanged: () => false }),
        // Without this downshift starts with the selected caption as the filter text.
        initialInputValue: "",
        // A single-select menu opens on its first option; a multi-select opens with no highlight.
        defaultHighlightedIndex: multi ? undefined : 0,
        stateReducer,
        getA11yStatusMessage(options) {
            if (multi) {
                let message =
                    selectedIds.length > 0 ? `${t("a11ySelectedValue", selectedIds.map(captionOf).join(","))}. ` : "";
                if (!options.resultCount) {
                    return t("a11yNoOption");
                }
                if (!options.isOpen) {
                    return message;
                }
                if (options.previousResultCount !== options.resultCount || !options.highlightedItem) {
                    message += `${t("a11yOptionsAvailable", options.resultCount)}. ${t("a11yInstructions")}`;
                }
                return message;
            }
            const current = snapshot.value as string | null;
            const selectedItem = captionOf(current);
            let message = selectedItem
                ? current
                    ? `${t("a11ySelectedValue", selectedItem)}. `
                    : "No options selected."
                : "";
            if (!options.isOpen) {
                return message;
            }
            if (!options.resultCount) {
                return t("a11yNoOption");
            }
            if (options.resultCount > 0) {
                message += `${t("a11yOptionsAvailable", options.resultCount)}. ${t("a11yInstructions")}`;
            } else {
                return t("a11yNoOption");
            }
            return message;
        },
        onIsOpenChange({ isOpen: opened }) {
            if (opened) {
                requestOptions();
            }
        },
        onInputValueChange({ inputValue, type }: UseComboboxStateChange<string>) {
            if (type === useCombobox.stateChangeTypes.InputChange) {
                search(inputValue ?? "");
            } else {
                resetSearch();
            }
        },
        onSelectedItemChange({ selectedItem }) {
            if (multi) {
                return;
            }
            if (selectedItem) {
                select(selectedItem);
            } else {
                clear();
            }
        },
        onStateChange({ type, selectedItem }) {
            if (!multi) {
                return;
            }
            switch (type) {
                case useCombobox.stateChangeTypes.InputKeyDownEnter:
                case useCombobox.stateChangeTypes.ItemClick:
                    if (selectedItem) {
                        // React 18 can replay a click queued behind a mouse move, and downshift then reports it
                        // again. Deciding from this render's selection makes the replay a no-op, not a second toggle.
                        (selectedIds.includes(selectedItem) ? deselect : select)(selectedItem);
                    }
                    break;
                default:
                    break;
            }
        }
    });

    /**
     * Keeps keyboard focus on the selected items when one of them is removed with
     * Backspace/Delete.
     *
     * downshift removes the chip but only moves DOM focus when its own `activeIndex`
     * changes: its `SelectedItemKeyDownBackspace`/`SelectedItemKeyDownDelete` reducer
     * (downshift 7.6.2, dist/downshift.cjs.js) keeps `activeIndex` unchanged for every chip
     * except the last one, while its focus effect depends on `[activeIndex]`. So removing a
     * chip from anywhere but the end unmounts the focused element without focusing anything
     * else, and focus falls back to the document body.
     *
     * `Math.min(index, count - 1)` reproduces downshift's new `activeIndex` for every
     * position, so this focuses the element downshift also marks as active (tabIndex 0).
     *
     * Re-check this against downshift's implementation when upgrading downshift.
     */
    useEffect(() => {
        const removedIndex = chipToRefocusRef.current;
        if (removedIndex === null) {
            return;
        }
        chipToRefocusRef.current = null;
        const indexToFocus = Math.min(removedIndex, selectedItems.length - 1);
        if (indexToFocus < 0) {
            inputRef.current?.focus();
            return;
        }
        chipNodesRef.current[indexToFocus]?.focus();
        // Keyed on the number of chips so this runs on the render that actually removes the
        // chip: `selectedItems` can be a new array on any render, and running earlier would
        // focus the node that is about to unmount.
    }, [selectedItems.length]);

    // Stable, so memoised option rows can take it; a row calls it while it renders, which reads
    // the props of the same render.
    const latestOptionsRef = useRef({ getItemProps, snapshot });
    latestOptionsRef.current = { getItemProps, snapshot };
    const getOptionProps = useCallback(
        (index: number) => {
            const { getItemProps: itemProps, snapshot: current } = latestOptionsRef.current;
            const option = current.options[index];
            return {
                ...itemProps({ index, item: option.id }),
                // Quirk: in multi mode, while the selector has no value at all (not even an empty
                // list), options get no aria-selected attribute instead of "false". Kept as released.
                "aria-selected": multi && current.value === null ? undefined : option.selected
            };
        },
        [multi]
    );

    const { loadMore } = snapshot;
    const setPage = useCallback(() => loadMore(), [loadMore]);
    const [trackScrolling] = useInfiniteControl({
        hasMoreItems: snapshot.loading.hasMore,
        isInfinite: snapshot.loading.lazy,
        setPage
    });

    const rootProps = useMemo(
        () => ({
            onFocus(e: FocusEvent): void {
                if (!e.currentTarget?.contains(e.relatedTarget as Node | null)) {
                    enter();
                }
            },
            onBlur(e: FocusEvent): void {
                if (!e.currentTarget?.contains(e.relatedTarget as Node | null)) {
                    leave();
                    closeMenu();
                }
            }
        }),
        [enter, leave, closeMenu]
    );

    const hasLabel = Boolean(getInputLabel(snapshot.id));
    const chipsStyle = snapshot.settings.selectedItemsStyle === "boxes";

    return {
        isOpen,
        highlightedIndex,
        getRootProps: () => rootProps,
        getInputProps: () => {
            const ariaProps = {
                "aria-required": snapshot.a11y.required,
                "aria-label": !hasLabel && snapshot.a11y.label ? snapshot.a11y.label : undefined
            };
            const inputProps = multi
                ? getInputProps({
                      ...getDropdownProps({ preventKeyAction: isOpen }, { suppressRefError: true }),
                      ref: inputRef,
                      onKeyDown: (event: KeyboardEvent) => {
                          if (
                              isChipNavigationPermitted(event) &&
                              (event.key === "Backspace" || (event.key === "ArrowLeft" && chipsStyle))
                          ) {
                              setActiveIndex(selectedItems.length - 1);
                          }
                          if (event.key === " ") {
                              if (highlightedIndex >= 0) {
                                  const id = ids[highlightedIndex];
                                  if (id) {
                                      toggleItem(id);
                                      setInputValue("");
                                  }
                                  event.preventDefault();
                                  event.stopPropagation();
                              }
                          }
                      },
                      disabled: snapshot.readOnly,
                      readOnly: !snapshot.filterable,
                      ...ariaProps
                  })
                : getInputProps(
                      {
                          // No chips to navigate in single mode, but downshift's dev-mode checker
                          // expects every getter of a hook in use to be called.
                          ...getDropdownProps({ preventKeyAction: true }, { suppressRefError: true }),
                          disabled: snapshot.readOnly,
                          readOnly: !snapshot.filterable,
                          ref: inputRef,
                          ...ariaProps,
                          onKeyDown: snapshot.clearable
                              ? (e: KeyboardEvent<HTMLInputElement>) => {
                                    if (e.key === "Backspace" && e.currentTarget.value === "") {
                                        selectItem(null);
                                    }
                                }
                              : undefined
                      },
                      { suppressRefError: true }
                  );
            return {
                tabIndex: multi ? snapshot.tabIndex : (snapshot.tabIndex ?? 0),
                placeholder: " ",
                ...inputProps,
                "aria-labelledby": hasLabel ? inputProps["aria-labelledby"] : undefined,
                "aria-describedby": snapshot.a11y.describedBy,
                "aria-invalid": snapshot.validation ? true : undefined
            };
        },
        getToggleProps: () => getToggleButtonProps(),
        getMenuProps: () =>
            getMenuProps(
                {
                    onClick: multi ? () => inputRef.current?.focus() : undefined,
                    onMouseDown: preventMenuClose,
                    onScroll: snapshot.loading.lazy ? trackScrolling : undefined
                },
                { suppressRefError: true }
            ),
        getOptionProps,
        getChipProps: index =>
            getSelectedItemProps({
                selectedItem: snapshot.chips[index].id,
                index,
                ref: (node: HTMLDivElement | null) => {
                    chipNodesRef.current[index] = node;
                },
                onKeyDown: (event: KeyboardEvent) => {
                    // downshift removes the chip after this handler runs; remember
                    // which slot keyboard focus must return to once that renders.
                    if (event.key === "Backspace" || event.key === "Delete") {
                        chipToRefocusRef.current = index;
                    }
                }
            }),
        getChipRemoveProps: index => ({
            role: "button",
            "aria-label": t("removeSelection"),
            onClick: e => {
                stopPropagation(e);
                removeSelectedItem(snapshot.chips[index].id);
            }
        }),
        getClearProps: () => ({
            tabIndex: multi ? snapshot.tabIndex : (snapshot.tabIndex ?? 0),
            "aria-label": t("clearSelection"),
            onClick: e => {
                stopPropagation(e);
                inputRef.current?.focus();
                if (multi) {
                    if (snapshot.chips.length > 0) {
                        clear();
                    }
                } else {
                    clear();
                    reset();
                }
            }
        }),
        getSelectAllProps: () => ({
            id: `${snapshot.id}-select-all-button`,
            "aria-label": t("selectAll"),
            checked: snapshot.allSelected,
            disabled: snapshot.options.length === 0,
            onChange: () => {
                if (snapshot.allSelected === "all") {
                    clear();
                } else {
                    selectAll();
                }
            }
        })
    };
}
