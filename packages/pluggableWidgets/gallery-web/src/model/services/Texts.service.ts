import { ObjectItem } from "mendix";
import { makeAutoObservable } from "mobx";
import { PaginationTranslations } from "@mendix/widget-plugin-grid/components/Pagination";
import { SelectionCounterTexts } from "@mendix/widget-plugin-grid/core/models/selection.model";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { galleryTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../../typings/GalleryProps";
import { GalleryGateProps } from "../../typings/GalleryGateProps";

export class TextsService implements SelectionCounterTexts {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(private gate: DerivedPropsGate<GalleryGateProps>) {
        this.systemTexts = new SystemTextsService(gate, galleryTextDefaults);
        makeAutoObservable(this, {
            selectedCountSingularText: false,
            selectedCountPluralText: false,
            itemAriaLabel: false
        });
    }

    private get props(): GalleryGateProps {
        return this.gate.props;
    }

    get headerAriaLabel(): string {
        return this.systemTexts.translate("filterSectionTitle");
    }

    get listboxAriaLabel(): string {
        return this.systemTexts.translate("ariaLabelListBox");
    }

    get emptyMessageAriaLabel(): string {
        return this.systemTexts.translate("emptyMessageTitle");
    }

    get pagination(): SystemTexts<PaginationTranslations> {
        return this.systemTexts;
    }

    get loadMoreCaption(): string {
        return this.systemTexts.translate("loadMoreButtonCaption");
    }

    get clearSelectionButtonLabel(): string {
        return this.systemTexts.translate("clearSelectionButtonLabel");
    }

    selectedCountSingularText(count: number): string {
        return this.systemTexts.translate("selectedCountTemplateSingular", [`${count}`]);
    }

    selectedCountPluralText(count: number): string {
        return this.systemTexts.translate("selectedCountTemplatePlural", [`${count}`]);
    }

    itemAriaLabel(item: ObjectItem): string | undefined {
        return this.props.ariaLabelItem?.get(item).value;
    }
}
