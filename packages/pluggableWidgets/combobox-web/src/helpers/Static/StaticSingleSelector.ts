import { EditableValue } from "mendix";
import { action, makeObservable, observable } from "mobx";
import {
    ComboboxContainerProps,
    OptionsSourceStaticDataSourceType,
    StaticDataSourceCustomContentTypeEnum
} from "../../../typings/ComboboxProps";
import { SingleSelector, Status } from "../types";
import { StaticCaptionsProvider } from "./StaticCaptionsProvider";
import { StaticOptionsProvider } from "./StaticOptionsProvider";
import { extractStaticProps } from "./utils";
import { _valuesIsEqual } from "../utils";

export class StaticSingleSelector implements SingleSelector {
    type = "single" as const;
    attributeType: "string" | "big" | "boolean" | "date" = "string";
    selectorType: "context" | "database" | "static" = "static";
    status: Status = "unavailable";
    options: StaticOptionsProvider;
    caption: StaticCaptionsProvider;
    clearable = false;
    currentId: string | null = null;
    readOnly = false;
    customContentType: StaticDataSourceCustomContentTypeEnum = "no";
    validation?: string = undefined;
    protected _attr: EditableValue<string | Big | boolean | Date> | undefined;
    private _objectsMap: Map<string, OptionsSourceStaticDataSourceType> = new Map();

    constructor() {
        this.caption = new StaticCaptionsProvider(this._objectsMap);
        this.options = new StaticOptionsProvider(this.caption, this._objectsMap);
        makeObservable<this, "_attr">(this, {
            attributeType: observable,
            status: observable,
            clearable: observable,
            currentId: observable,
            readOnly: observable,
            customContentType: observable,
            validation: observable,
            _attr: observable.ref,
            updateProps: action,
            setValue: action
        });
    }

    updateProps(props: ComboboxContainerProps): void {
        const [attr, ds, emptyOption, clearable, filterType, customContentType] = extractStaticProps(props);
        this._attr = attr;
        this.caption.updateProps({
            emptyOptionText: emptyOption,
            customContentType,
            caption: this._attr.displayValue
        });

        this.options._updateProps({
            ds,
            filterType
        });

        if (
            !attr ||
            attr.status === "unavailable" ||
            !ds ||
            ds[0].staticDataSourceValue.status === "unavailable" ||
            ds[0].staticDataSourceCaption.status === "unavailable" ||
            !emptyOption ||
            emptyOption.status === "unavailable"
        ) {
            this.status = "unavailable";
            this.currentId = null;
            this.clearable = false;
            return;
        }
        if (attr.value === undefined || attr.value === "") {
            this.currentId = null;
        } else if (ds.length > 0 && ds[0].staticDataSourceValue.status === "available") {
            const index = ds.findIndex(option => _valuesIsEqual(option.staticDataSourceValue.value, attr.value));
            if (index !== -1) {
                this.currentId = index.toString();
            }
        }
        this.clearable = clearable;
        this.status = attr.status;
        this.readOnly = attr.readOnly;
        this.customContentType = customContentType;
        this.validation = attr.validation;
        this.attributeType =
            typeof attr.universe?.[0] === "boolean"
                ? "boolean"
                : attr.formatter?.type === "datetime"
                  ? "date"
                  : "string";
    }

    setValue(key: string | null): void {
        const value = this._objectsMap.get(key || "");
        this._attr?.setValue(value?.staticDataSourceValue.value);
        this.currentId = key;
    }
}
