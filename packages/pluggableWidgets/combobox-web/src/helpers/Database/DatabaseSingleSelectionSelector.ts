import { EditableValue, ListAttributeValue, ObjectItem, SelectionSingleValue } from "mendix";
import { action, makeObservable, observable } from "mobx";
import {
    ComboboxContainerProps,
    LoadingTypeEnum,
    OptionsSourceAssociationCustomContentTypeEnum
} from "../../../typings/ComboboxProps";
import { LazyLoadProvider } from "../LazyLoadProvider";
import { SingleSelector, Status } from "../types";
import { _valuesIsEqual } from "../utils";
import { DatabaseCaptionsProvider } from "./DatabaseCaptionsProvider";
import { DatabaseOptionsProvider } from "./DatabaseOptionsProvider";
import { DatabaseValuesProvider } from "./DatabaseValuesProvider";
import { extractDatabaseProps, getReadonly } from "./utils";

export class DatabaseSingleSelectionSelector<
    T extends string | Big,
    R extends EditableValue<T>
> implements SingleSelector {
    caption: DatabaseCaptionsProvider;
    clearable = false;
    currentId: string | null = null;
    customContentType: OptionsSourceAssociationCustomContentTypeEnum = "no";
    lazyLoading = false;
    loadingType?: LoadingTypeEnum;
    options: DatabaseOptionsProvider;
    readOnly = false;
    status: Status = "unavailable";
    type = "single" as const;
    protected _objectsMap: Map<string, ObjectItem> = new Map();
    protected lazyLoader: LazyLoadProvider = new LazyLoadProvider();

    validation?: string = undefined;
    values: DatabaseValuesProvider;
    protected _attr: R | undefined;
    private selection?: SelectionSingleValue;

    constructor(props: { filterInputDebounceInterval: number }) {
        this.caption = new DatabaseCaptionsProvider(this._objectsMap);
        this.options = new DatabaseOptionsProvider(this.caption, this._objectsMap, props.filterInputDebounceInterval);
        this.values = new DatabaseValuesProvider(this._objectsMap);
        makeObservable<this, "_attr" | "selection">(this, {
            clearable: observable,
            currentId: observable,
            customContentType: observable,
            lazyLoading: observable,
            loadingType: observable,
            readOnly: observable,
            status: observable,
            validation: observable,
            _attr: observable.ref,
            selection: observable.ref,
            updateProps: action,
            setAttributeValue: action,
            setValue: action
        });
    }

    updateProps(props: ComboboxContainerProps): void {
        const {
            targetAttribute,
            captionProvider,
            captionType,
            clearable,
            customContent,
            customContentType,
            ds,
            emptyOption,
            filterType,
            lazyLoading,
            loadingType,
            valueSourceAttribute
        } = extractDatabaseProps(props);

        if (ds.status === "loading" && (!lazyLoading || ds.limit !== Infinity)) {
            return;
        }

        this._attr = targetAttribute as R;
        this.readOnly = getReadonly(targetAttribute, props.customEditability, props.customEditabilityExpression);
        this.lazyLoader.updateProps(ds);
        this.lazyLoader.setLimit(
            this.lazyLoader.getLimit(ds.limit, this.readOnly, targetAttribute?.status ?? ds.status, lazyLoading)
        );

        this.caption.updateProps({
            emptyOptionText: emptyOption,
            formattingAttributeOrExpression: captionProvider,
            customContent,
            customContentType,
            attribute: valueSourceAttribute,
            caption: targetAttribute?.displayValue
        });

        this.options._updateProps({
            ds,
            filterType,
            lazyLoading,
            attributeId: captionType === "attribute" ? (captionProvider as ListAttributeValue<string>).id : undefined
        });

        this.values.updateProps({
            valueAttribute: valueSourceAttribute
        });

        if (!ds || ds.status === "unavailable" || !emptyOption || emptyOption.status === "unavailable") {
            this.status = "unavailable";
            this.currentId = null;
            this.clearable = false;
            return;
        }
        if (targetAttribute?.status === "available") {
            if (
                targetAttribute.value &&
                (!this.currentId || !_valuesIsEqual(targetAttribute.value, this.values.get(this.currentId)))
            ) {
                const allOptions = this.options.getAll();
                if (allOptions.length > 0) {
                    const obj = this.options.getAll().find(option => {
                        return _valuesIsEqual(targetAttribute.value, this.values.get(option));
                    });
                    if (obj) {
                        this.currentId = obj;
                    } else {
                        // NOTE: should not hit this scope normally
                        // if the value is not in the options list, but there is a value from attribute
                        // there is probably a mismatch between the value and the datasource
                        // logical next step is to try to reload the attribute value
                        if (allOptions.length <= 1) {
                            this.options.loadSelectedValue(targetAttribute.value?.toString(), valueSourceAttribute?.id);
                        }
                    }
                } else {
                    // should hit on initial condition whereas:
                    // no options are loaded yet : (allOptions.length > 0)
                    // but there is a value from target attribute : (!this.currentId)
                    this.options.loadSelectedValue(targetAttribute.value?.toString(), valueSourceAttribute?.id);
                }
            } else if (!targetAttribute.value && this.currentId) {
                this.currentId = null;
                if (this.selection?.selection) {
                    this.selection.setSelection(undefined);
                }
            }
        }

        this.status = targetAttribute?.status ?? ds.status;
        this.validation = targetAttribute?.validation;
        this.selection = props.optionsSourceDatabaseItemSelection as SelectionSingleValue;
        this.selection.setKeepSelection?.(() => true);
        if (!targetAttribute) {
            this.currentId = this.selection.selection?.id ?? null;
        }

        this.clearable = clearable;
        this.customContentType = customContentType;
        this.lazyLoading = lazyLoading;
        this.loadingType = loadingType;

        if (this.selection.selection === undefined) {
            const objectId = this.options.getAll().find(option => {
                return targetAttribute && _valuesIsEqual(targetAttribute?.value, this.values.get(option));
            });
            if (objectId) {
                this.selection.setSelection(this.options._optionToValue(objectId));
            }
        }
    }

    setAttributeValue(value: T): void {
        if (this._attr) {
            this._attr.setValue(value);
        }
    }

    setValue(objectId: string | null): void {
        const value = this.values.get(objectId) as T;
        this.setAttributeValue(value);
        if (objectId !== (this.selection?.selection?.id ?? "")) {
            this.selection?.setSelection(this.options._optionToValue(objectId));
        }
        this.currentId = objectId;
    }
}
