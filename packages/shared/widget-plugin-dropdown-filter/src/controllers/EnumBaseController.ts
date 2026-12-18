import { ActionValue, DynamicValue, EditableValue } from "mendix";
import { autorun, computed, makeObservable } from "mobx";
import { disposeBatch } from "@mendix/widget-plugin-mobx-kit/disposeBatch";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { BaseController } from "./BaseController";
import { EnumFilterStore } from "../stores/EnumFilterStore";

export class EnumBaseController extends BaseController<EnumFilterStore> {
    protected readonly gate: DerivedPropsGate<EnumBaseControllerProps>;

    constructor({ gate, multiselect }: { gate: DerivedPropsGate<EnumBaseControllerProps>; multiselect: boolean }) {
        super({ gate, multiselect });
        this.gate = gate;
        makeObservable<this, "filterOptions">(this, {
            filterOptions: computed.struct
        });
    }

    private get filterOptions(): Array<CustomOption<string>> {
        return this.gate.props.filterOptions.map(this.toStoreOption);
    }

    setup(): () => void {
        const [addDisposer, dispose] = disposeBatch();

        addDisposer(this.changeHelper.setup());

        addDisposer(
            autorun(() => {
                if (this.filterOptions.length > 0) {
                    this.filterStore.setCustomOptions(this.filterOptions);
                }
            })
        );

        if (this.defaultValue) {
            this.filterStore.setDefaultSelected(this.defaultValue);
        }

        return dispose;
    }

    toStoreOption = (opt: CustomOption<DynamicValue<string>>): CustomOption<string> => ({
        caption: `${opt.caption?.value}`,
        value: `${opt.value?.value}`
    });
}

export interface EnumBaseControllerProps {
    defaultValue?: string;
    filterOptions: Array<CustomOption<DynamicValue<string>>>;
    filterStore: EnumFilterStore;
    multiselect: boolean;
    onChange?: ActionValue;
    valueAttribute?: EditableValue<string>;
    emptyOptionCaption: string;
    emptySelectionCaption: string;
    placeholder: string;
    ariaLabel: string;
    selectionNotAppliedCaption: (count: number) => string;
}

export interface CustomOption<T> {
    caption: T;
    value: T;
}
