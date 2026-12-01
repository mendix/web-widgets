import { makeAutoObservable } from "mobx";
import { SelectionCounterTexts } from "@mendix/widget-plugin-grid/core/models/selection.model";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { galleryTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../../typings/GalleryProps";
import { GalleryGateProps } from "../../typings/GalleryGateProps";

export class TextsService implements SelectionCounterTexts {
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

    get clearSelectionButtonLabel(): string {
        return this.gate.props.clearSelectionButtonLabel?.value || "Clear selection";
    }

    selectedCountSingularText(count: number): string {
        const template = this.gate.props.selectedCountTemplateSingular?.value || "%d item selected";
        return template.replace("%d", `${count}`);
    }

    selectedCountPluralText(count: number): string {
        const template = this.gate.props.selectedCountTemplatePlural?.value || "%d items selected";
        return template.replace("%d", `${count}`);
    }
}
