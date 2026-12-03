import { ObjectItem } from "mendix";
import { makeAutoObservable } from "mobx";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { galleryTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../../typings/GalleryProps";
import { GalleryGateProps } from "../../typings/GalleryGateProps";

export class TextsService {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(private gate: DerivedPropsGate<GalleryGateProps>) {
        this.systemTexts = new SystemTextsService(gate, galleryTextDefaults);
        makeAutoObservable(this, { selectedCountText: false, itemAriaLabel: false });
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

    get loadMoreCaption(): string {
        return this.systemTexts.translate("loadMoreButtonCaption");
    }

    get clearSelectionButtonLabel(): string {
        return this.systemTexts.translate("clearSelectionButtonLabel");
    }

    selectedCountText(count: number): string {
        if (count > 1) return this.systemTexts.translate("selectedCountTemplatePlural", [`${count}`]);
        if (count === 1) return this.systemTexts.translate("selectedCountTemplateSingular", ["1"]);
        return "";
    }

    itemAriaLabel(item: ObjectItem): string | undefined {
        return this.props.ariaLabelItem?.get(item).value;
    }
}
