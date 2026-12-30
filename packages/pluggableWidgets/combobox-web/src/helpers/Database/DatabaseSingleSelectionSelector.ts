import { Big } from "big.js";
import { EditableValue, ObjectItem, SelectionSingleValue, ValueStatus } from "mendix";
import { action, autorun, comparer, computed, makeObservable, observable, reaction, when } from "mobx";
import { DerivedPropsGate, disposeBatch, SetupComponent } from "@mendix/widget-plugin-mobx-kit/main";
import { ComboboxConfig } from "../../core/Combobox.config";
import { ComboboxSetupHost } from "../../core/ComboboxSetup.service";
import { SingleSelector, Status } from "../types";
import { _valuesIsEqual } from "../utils";
import { BaseDatabaseSelector, DatabaseGateProps } from "./BaseDatabaseSelector";
import { assertCompatibleTypes, getReadonly } from "./utils";

export class DatabaseSingleSelectionSelector extends BaseDatabaseSelector implements SingleSelector, SetupComponent {
    readonly type = "single";
    /** The datasource has been available at least once. */
    private loaded = false;
    /**
     * The item the bound value was last found on. A search or a read-only state can leave it out
     * of the loaded page; the selection stays on it while its value is still the bound one.
     */
    private boundItem?: ObjectItem = undefined;

    constructor(
        private readonly host: ComboboxSetupHost,
        gate: DerivedPropsGate<DatabaseGateProps>,
        config: ComboboxConfig
    ) {
        super(host, gate, config);
        makeObservable<this, "available" | "loaded" | "boundItem" | "selectedItems" | "pageMatch">(this, {
            loaded: observable,
            boundItem: observable.ref,
            selectedItems: computed,
            pageMatch: computed,
            available: computed,
            readOnly: computed,
            status: computed,
            validation: computed,
            clearable: computed,
            currentId: computed,
            setValue: action
        });
        host.add(this);
    }

    private get attr(): EditableValue<string | Big> | undefined {
        return this.gate.props.databaseAttributeString;
    }

    private get selectionValue(): SelectionSingleValue | undefined {
        return this.selection as SelectionSingleValue | undefined;
    }

    private get available(): boolean {
        return this.ds.status !== "unavailable" && this.emptyOptionAvailable;
    }

    get readOnly(): boolean {
        return getReadonly(this.attr, this.config.customEditability, this.gate.props.customEditabilityExpression);
    }

    protected get displayValue(): string | undefined {
        return this.attr?.displayValue;
    }

    protected get selectedItems(): ObjectItem[] | undefined {
        return this.boundItem ? [this.boundItem] : undefined;
    }

    protected get limitStatus(): ValueStatus | undefined {
        return this.attr?.status;
    }

    get status(): Status {
        if (!this.available) {
            return "unavailable";
        }
        if (this.ds.status === "loading") {
            // Until the first page arrives the widget shows its placeholder, as the released
            // widget did; later reloads keep the control on screen.
            return this.loaded ? "loading" : "unavailable";
        }
        return this.attr?.status ?? "available";
    }

    get validation(): string | undefined {
        return this.attr?.validation;
    }

    get clearable(): boolean {
        return this.available && this.config.clearable;
    }

    /** The option whose value equals the bound attribute's; without a bound attribute, the datasource selection. */
    get currentId(): string | null {
        if (!this.available) {
            return null;
        }
        const { attr } = this;
        if (!attr) {
            return this.selectionValue?.selection?.id ?? null;
        }
        assertCompatibleTypes(attr, this.gate.props.optionsSourceDatabaseValueAttribute);
        if (!attr.value) {
            return null;
        }
        const item = this.boundItem;
        return this.pageMatch ?? (item && _valuesIsEqual(attr.value, this.itemValue(item)) ? item.id : null);
    }

    /** The option in the loaded page whose value equals the bound attribute's. */
    private get pageMatch(): string | null {
        const value = this.attr?.value;
        if (!value) {
            return null;
        }
        return this.options.ids.find(id => _valuesIsEqual(value, this.optionValue(id))) ?? null;
    }

    setValue(id: string | null): void {
        const item = this.options.item(id);
        if (item) {
            this.boundItem = item;
        }
        this.attr?.setValue(this.optionValue(id));
        const selection = this.selectionValue;
        if (selection && id !== (selection.selection?.id ?? "")) {
            selection.setSelection(this.options.item(id));
        }
    }

    /**
     * Keeps the datasource selection in step with the bound attribute, and fetches a
     * bound value that is outside the loaded page so its caption can show.
     */
    setup(): () => void {
        const [add, disposeAll] = disposeBatch();
        const { schedule } = this.host;
        add(autorun(() => this.selectionValue?.setKeepSelection?.(() => true), { scheduler: schedule }));
        add(
            reaction(
                () => this.pageMatch,
                id => {
                    const item = this.options.item(id);
                    if (item) {
                        this.boundItem = item;
                    }
                },
                { fireImmediately: true }
            )
        );
        add(
            when(
                () => this.ds.status === "available",
                action(() => {
                    this.loaded = true;
                })
            )
        );
        add(
            reaction(
                () => ({
                    value: this.attr?.value,
                    ids: this.options.ids,
                    readOnly: this.readOnly,
                    searching: this.options.searchTerm !== "",
                    ready: this.available && this.ds.status === "available" && this.attr?.status === "available"
                }),
                ({ value, ids, readOnly, searching, ready }) => {
                    if (!ready) {
                        return;
                    }
                    const id = this.currentId;
                    const selection = this.selectionValue;
                    const valueAttribute = this.gate.props.optionsSourceDatabaseValueAttribute;
                    if (value && valueAttribute && id === null && ids.length <= 1 && !searching) {
                        this.options.loadSelectedValue(value, valueAttribute.id);
                    }
                    if (!value && selection?.selection) {
                        selection.setSelection(undefined);
                    }
                    // Initializing the selection runs "On selection", which a read-only control must not do.
                    if (id !== null && !readOnly && selection && selection.selection === undefined) {
                        selection.setSelection(this.options.item(id));
                    }
                },
                { fireImmediately: true, equals: comparer.structural, scheduler: schedule }
            )
        );
        return disposeAll;
    }
}
