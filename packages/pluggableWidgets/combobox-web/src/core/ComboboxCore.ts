import { action, computed, makeObservable } from "mobx";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { executeAction } from "@mendix/widget-plugin-platform/framework/execute-action";
import { ComboboxConfig } from "./Combobox.config";
import { ComboboxGateProps } from "./ComboboxGate";
import {
    ComboboxSettings,
    ComboboxLoading,
    ComboboxOptionSnapshot,
    ComboboxTexts,
    ComboboxSnapshot
} from "./ComboboxSnapshot";
import { FilterInputEventService } from "./FilterInputEvent.service";
import { OptionList } from "./OptionList";
import { TextsService } from "./Texts.service";
import { Translate, WidgetStatus } from "./WidgetSnapshot";
import { MultiSelector, Selector, SingleSelector, Status } from "../helpers/types";
import { textOrFallback } from "../helpers/utils";

type Envelope = Pick<
    ComboboxSnapshot,
    "id" | "status" | "readOnly" | "validation" | "a11y" | "tabIndex" | "className" | "style"
>;
type Selection = Pick<ComboboxSnapshot, "value" | "selected" | "chips" | "placeholder" | "allSelected">;
type Flags = Pick<ComboboxSnapshot, "mode" | "clearable" | "filterable" | "canSelectAll">;
type Commands = Pick<
    ComboboxSnapshot,
    | "select"
    | "deselect"
    | "toggleItem"
    | "clear"
    | "selectAll"
    | "search"
    | "resetSearch"
    | "requestOptions"
    | "loadMore"
    | "enter"
    | "leave"
>;
type ParameterizedText = "a11ySelectedValue" | "a11yOptionsAvailable" | "a11yOptionSelected" | "a11yValueRemoved";

/**
 * The text per key without parameters. `emptyOption` comes from the captions provider, which
 * already handles its status.
 */
type TextValues = Record<Exclude<keyof ComboboxTexts, "emptyOption" | ParameterizedText>, string>;

function toWidgetStatus(status: Status): WidgetStatus {
    return status === "available" ? "ready" : status;
}

function settings(config: ComboboxConfig): ComboboxSettings {
    return Object.freeze({
        readOnlyStyle: config.readOnlyStyle,
        selectedItemsStyle: config.selectedItemsStyle,
        selectionMethod: config.selectionMethod,
        loadingType: config.loadingType,
        customContentType: config.customContentType
    });
}

/**
 * The combobox Core: derives the snapshot from the selector store, the static config and the
 * props gate, and turns commands into selector writes and Mendix actions. The View never sees
 * MobX; it reads `snapshot` through `useSyncExternalStore`.
 */
export class ComboboxCore<S extends Selector = Selector> {
    readonly settings: ComboboxSettings;
    private readonly optionList = new OptionList();
    private readonly chipList = new OptionList();
    private readonly selectedList = new OptionList();
    readonly commands: Commands;
    readonly t: Translate<ComboboxTexts>;

    constructor(
        /** The selector seam: the model the Core derives from. */
        public readonly selector: S,
        private readonly config: ComboboxConfig,
        private readonly gate: DerivedPropsGate<ComboboxGateProps>,
        private readonly filterInputEvent: FilterInputEventService,
        private readonly systemTexts: TextsService
    ) {
        this.settings = settings(config);
        this.t = (key, ...params) => this.translate(key, ...params);
        makeObservable<this, "texts" | "envelope" | "options" | "selection" | "flags" | "loading">(this, {
            texts: computed,
            envelope: computed,
            options: computed,
            selection: computed,
            flags: computed,
            loading: computed,
            snapshot: computed({ keepAlive: true }),
            select: action,
            deselect: action,
            toggleItem: action,
            clear: action,
            selectAll: action,
            search: action,
            resetSearch: action,
            requestOptions: action,
            loadMore: action,
            enter: action,
            leave: action
        });
        // Bound after makeObservable, so that the bound functions are the action wrappers.
        this.commands = {
            select: this.select.bind(this),
            deselect: this.deselect.bind(this),
            toggleItem: this.toggleItem.bind(this),
            clear: this.clear.bind(this),
            selectAll: this.selectAll.bind(this),
            search: this.search.bind(this),
            resetSearch: this.resetSearch.bind(this),
            requestOptions: this.requestOptions.bind(this),
            loadMore: this.loadMore.bind(this),
            enter: this.enter.bind(this),
            leave: this.leave.bind(this)
        };
    }

    private get multi(): MultiSelector | null {
        return this.selector.type === "multi" ? this.selector : null;
    }

    private get texts(): TextValues {
        const { systemTexts } = this;
        const noOptions = this.gate.props.noOptionsText?.value;
        return {
            noOptions: noOptions ?? "",
            clearSelection: systemTexts.translate("clearButtonAriaLabel"),
            removeSelection: systemTexts.translate("removeValueAriaLabel"),
            selectAll: systemTexts.translate("selectAllButtonCaption"),
            a11yInstructions: systemTexts.translate("a11yInstructions"),
            a11yNoOption: textOrFallback(noOptions, systemTexts.translate("a11yNoOptions")),
            a11yNoOptionSelected: systemTexts.translate("a11yNoOptionSelected")
        };
    }

    private translate<K extends keyof ComboboxTexts>(key: K, ...params: ComboboxTexts[K]): string {
        switch (key) {
            case "emptyOption":
                return this.selector.caption.emptyCaption;
            case "a11ySelectedValue":
            case "a11yOptionsAvailable":
            case "a11yOptionSelected":
            case "a11yValueRemoved":
                return this.systemTexts.translate(key as ParameterizedText, [`${params[0]}`]);
            default:
                return this.texts[key as keyof TextValues];
        }
    }

    private get envelope(): Envelope {
        const { selector, config } = this;
        const props = this.gate.props;
        const a11y = {
            label: props.ariaLabel?.value,
            required: props.ariaRequired.value ?? false,
            describedBy: selector.validation ? `${config.id}-validation-message` : undefined
        };
        return {
            id: config.id,
            status: toWidgetStatus(selector.status),
            readOnly: selector.readOnly,
            validation: selector.validation,
            a11y,
            tabIndex: config.tabIndex
        };
    }

    private option(id: string, selected: boolean): ComboboxOptionSnapshot {
        return { id, caption: this.selector.caption.get(id), selected };
    }

    private get options(): readonly ComboboxOptionSnapshot[] {
        const { selector, multi } = this;
        const ids = multi ? multi.getOptions() : selector.options.getAll();
        return this.optionList.share(
            ids.map(id => this.option(id, multi ? (multi.currentId?.includes(id) ?? false) : selector.currentId === id))
        );
    }

    private get selection(): Selection {
        const { selector, multi } = this;
        let next: Selection;
        if (multi) {
            next = {
                value: multi.currentId,
                selected: null,
                chips: this.chipList.share((multi.currentId ?? []).map(id => this.option(id, true))),
                placeholder: selector.caption.emptyCaption,
                allSelected: multi.isOptionsSelected()
            };
        } else {
            const single = selector as SingleSelector;
            const [selected = null] = this.selectedList.share(
                single.currentId === null ? [] : [this.option(single.currentId, true)]
            );
            next = {
                value: single.currentId,
                selected,
                chips: [],
                placeholder: selector.caption.get(null),
                allSelected: "none"
            };
        }
        return next;
    }

    private get flags(): Flags {
        const { selector, config } = this;
        return {
            mode: config.mode,
            clearable: selector.clearable,
            filterable: config.filterType !== "none",
            canSelectAll: config.selectAllButton
        };
    }

    private get loading(): ComboboxLoading {
        const { options } = this.selector;
        return {
            lazy: this.config.lazyLoading,
            isLoading: options.isLoading,
            hasMore: options.hasMore
        };
    }

    get snapshot(): ComboboxSnapshot {
        return {
            ...this.envelope,
            ...this.flags,
            ...this.selection,
            ...this.commands,
            searchTerm: this.selector.options.searchTerm,
            settings: this.settings,
            options: this.options,
            loading: this.loading,
            slots: {
                menuFooter: this.config.showFooter ? this.gate.props.menuFooterContent : undefined,
                optionContent: this.selector.caption.customContent
            },
            t: this.t
        };
    }

    // Commands. Selection writes go through the selector, which writes to the Mendix value; the
    // new value then arrives through props like any other Mendix change.

    select(id: string): void {
        const { multi } = this;
        if (multi) {
            const current = multi.currentId ?? [];
            if (!current.includes(id)) {
                multi.setValue([...current, id]);
            }
        } else {
            (this.selector as SingleSelector).setValue(id);
        }
    }

    deselect(id: string): void {
        const { multi } = this;
        if (multi) {
            const current = multi.currentId ?? [];
            if (current.includes(id)) {
                multi.setValue(current.filter(item => item !== id));
            }
        } else if (this.selector.currentId === id) {
            (this.selector as SingleSelector).setValue(null);
        }
    }

    toggleItem(id: string): void {
        const selected = this.multi ? (this.multi.currentId?.includes(id) ?? false) : this.selector.currentId === id;
        if (selected) {
            this.deselect(id);
        } else {
            this.select(id);
        }
    }

    clear(): void {
        if (this.multi) {
            this.multi.setValue([]);
        } else {
            (this.selector as SingleSelector).setValue(null);
        }
    }

    selectAll(): void {
        this.multi?.setValue(this.selector.options.getAll());
    }

    search(text: string): void {
        this.selector.options.setSearchTerm(text);
        this.filterInputEvent.notify(text);
    }

    resetSearch(): void {
        this.selector.options.setSearchTerm("");
    }

    requestOptions(): void {
        this.selector.options.requestFirstPage();
    }

    loadMore(): void {
        this.selector.options.loadMore();
    }

    enter(): void {
        executeAction(this.gate.props.onEnterEvent);
    }

    leave(): void {
        executeAction(this.gate.props.onLeaveEvent);
    }
}
