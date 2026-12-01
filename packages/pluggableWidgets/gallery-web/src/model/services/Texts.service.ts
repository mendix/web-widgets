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
        makeAutoObservable(this);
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

    get loadMoreCaption(): string | undefined {
        return this.gate.props.loadMoreButtonCaption?.value;
    }
}
