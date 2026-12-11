import { computed, makeObservable } from "mobx";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import {
    OptionsSourceAssociationCustomContentTypeEnum,
    OptionsSourceStaticDataSourceType
} from "../../../typings/ComboboxProps";
import { CaptionsProvider, OptionContent } from "../types";
import { StaticGateProps } from "./gate";

const UNAVAILABLE_CAPTION = "<...>";

export class StaticCaptionsProvider implements CaptionsProvider {
    constructor(
        private readonly gate: DerivedPropsGate<StaticGateProps>,
        private readonly customContentType: OptionsSourceAssociationCustomContentTypeEnum
    ) {
        makeObservable(this, { emptyCaption: computed, customContent: computed });
    }

    get emptyCaption(): string {
        const text = this.gate.props.emptyOptionText;
        return !text || text.status === "unavailable" ? "" : (text.value ?? "");
    }

    private entry(id: string): OptionsSourceStaticDataSourceType | undefined {
        return this.gate.props.optionsSourceStaticDataSource[Number(id)];
    }

    /** The empty option shows the attribute's display value when it has one. */
    get(id: string | null): string {
        if (id === null) {
            return this.gate.props.staticAttribute.displayValue || this.emptyCaption;
        }
        const caption = this.entry(id)?.staticDataSourceCaption;
        if (!caption || !caption.status || caption.status === "unavailable") {
            return UNAVAILABLE_CAPTION;
        }
        return caption.value?.toString() || "";
    }

    get customContent(): OptionContent | undefined {
        if (this.customContentType === "no") {
            return undefined;
        }
        const entries = this.gate.props.optionsSourceStaticDataSource;
        return id => entries[Number(id)]?.staticDataSourceCustomContent ?? undefined;
    }
}
