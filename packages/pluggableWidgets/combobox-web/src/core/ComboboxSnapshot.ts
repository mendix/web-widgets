import { ReactNode } from "react";
import { WidgetSnapshot } from "./WidgetSnapshot";
import {
    LoadingTypeEnum,
    OptionsSourceAssociationCustomContentTypeEnum,
    ReadOnlyStyleEnum,
    SelectedItemsStyleEnum,
    SelectionMethodEnum
} from "../../typings/ComboboxProps";

export interface ComboboxOptionSnapshot {
    id: string;
    /** Always present: the caption attribute, expression or static caption. */
    caption: string;
    /**
     * What the View places for this option. The captions provider renders it (plain caption markup
     * or the custom content configured in Studio Pro), so the editor preview keeps its design-mode
     * overrides.
     */
    content: ReactNode;
    selected: boolean;
    highlighted: boolean;
}

/** Studio Pro settings under their XML names, as the widget applies them. */
export interface ComboboxSettings {
    readOnlyStyle: ReadOnlyStyleEnum;
    /** Multi-select only; `boxes` when row-click selection or custom content everywhere requires it. */
    selectedItemsStyle: SelectedItemsStyleEnum;
    selectionMethod: SelectionMethodEnum;
    loadingType: LoadingTypeEnum;
    /** Of the configured options source. */
    customContentType: OptionsSourceAssociationCustomContentTypeEnum;
}

export type ComboboxTexts = {
    noOptions: [];
    emptyOption: [];
    clearSelection: [];
    removeSelection: [];
    selectAll: [];
    a11ySelectedValue: [caption: string];
    a11yOptionsAvailable: [count: number];
    a11yInstructions: [];
    a11yNoOption: [];
};

export interface ComboboxLoading {
    /** The datasource is paged and the menu loads more on scroll. */
    lazy: boolean;
    isLoading: boolean;
    hasMore: boolean;
}

/**
 * The combobox snapshot. All state lives in the Core, including the open flag, the input text
 * and the highlighted index; a behaviour library such as downshift runs in controlled mode
 * against it.
 */
export interface ComboboxSnapshot extends WidgetSnapshot<ComboboxSettings, ComboboxTexts> {
    mode: "single" | "multi";

    // state
    options: readonly ComboboxOptionSnapshot[];
    value: string | readonly string[] | null;
    /** Single mode: the selected option, with its content rendered for the input area. */
    selected: ComboboxOptionSnapshot | null;
    /** Multi mode: the selected options in the configured order, content rendered for a chip. */
    chips: readonly ComboboxOptionSnapshot[];
    /**
     * What the input area shows when it is not being typed in: the selected caption or custom
     * content in single mode, the joined captions or an empty string in multi mode, the empty
     * option text when nothing is selected.
     */
    selectedContent: ReactNode;
    /** The filter text typed in the input. Empty while nothing is typed. */
    inputValue: string;
    isOpen: boolean;
    /** Index into `options` of the highlighted option, or -1. */
    highlightedIndex: number;
    clearable: boolean;
    filterable: boolean;
    /** Multi mode: the select-all control is configured. */
    canSelectAll: boolean;
    /** Multi mode: state of the select-all control. */
    allSelected: "all" | "some" | "none";
    loading: ComboboxLoading;
    slots: { menuFooter?: ReactNode };

    // commands, referentially stable
    open(): void;
    close(): void;
    toggle(): void;
    highlight(index: number): void;
    select(id: string): void;
    deselect(id: string): void;
    toggleItem(id: string): void;
    clear(): void;
    selectAll(): void;
    /**
     * Sets the filter text. `input` is the user typing and also runs the "On change filter input"
     * action; `reset` is the View clearing the text after a selection or on close and runs nothing.
     */
    setInputValue(text: string, reason?: "input" | "reset"): void;
    loadMore(): void;
    /** The widget received focus from outside: runs the "On enter" action. */
    enter(): void;
    /** Focus left the widget: runs the "On leave" action and closes the menu. */
    leave(): void;
}
