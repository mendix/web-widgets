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
    selected: boolean;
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
    a11yOptionSelected: [caption: string];
    a11yValueRemoved: [caption: string];
    a11yNoOptionSelected: [];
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
 * The combobox snapshot: the widget's state and commands. Interaction state (the open flag, the
 * input text, the highlighted option) belongs to the View; the View reports what the Core needs
 * through `search`, `resetSearch` and `requestOptions`.
 */
export interface ComboboxSnapshot extends WidgetSnapshot<ComboboxSettings, ComboboxTexts> {
    mode: "single" | "multi";

    // state
    options: readonly ComboboxOptionSnapshot[];
    value: string | readonly string[] | null;
    /** Single mode: the selected option. */
    selected: ComboboxOptionSnapshot | null;
    /** Multi mode: the selected options in the configured order. */
    chips: readonly ComboboxOptionSnapshot[];
    /**
     * The caption for no selection: the empty option text, or in single mode the bound value's
     * display value while no option represents it.
     */
    placeholder: string;
    /** The text the options are narrowed by. Empty while nothing is typed. */
    searchTerm: string;
    clearable: boolean;
    filterable: boolean;
    /** Multi mode: the select-all control is configured. */
    canSelectAll: boolean;
    /** Multi mode: state of the select-all control. */
    allSelected: "all" | "some" | "none";
    loading: ComboboxLoading;
    /** Widgets configured in Studio Pro, which only React can render. The View decides where they go. */
    slots: {
        menuFooter?: ReactNode;
        /** Present when custom content is configured; undefined for an option without content. */
        optionContent?: (id: string) => ReactNode;
    };

    // commands, referentially stable
    select(id: string): void;
    deselect(id: string): void;
    toggleItem(id: string): void;
    clear(): void;
    selectAll(): void;
    /** The user typed: narrows the options and runs the "On change filter input" action. */
    search(text: string): void;
    /** The View cleared the input text, after a selection or on close: shows every option and runs nothing. */
    resetSearch(): void;
    /** The options are about to be shown: loads the first page when lazy loading. */
    requestOptions(): void;
    loadMore(): void;
    /** The widget received focus from outside: runs the "On enter" action. */
    enter(): void;
    /** Focus left the widget: runs the "On leave" action. */
    leave(): void;
}
