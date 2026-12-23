import { makeAutoObservable } from "mobx";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { CropAriaLabels, cropAriaLabels } from "./cropAriaLabels";
import { imageCropperTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../typings/ImageCropperProps";

export class TextsService {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(gate: DerivedPropsGate<{ texts?: SystemTexts<Translations> }>) {
        this.systemTexts = new SystemTextsService(gate, imageCropperTextDefaults);
        makeAutoObservable(this);
    }

    get grayscaleCaption(): string {
        return this.systemTexts.translate("grayscaleCaption");
    }

    get resetCaption(): string {
        return this.systemTexts.translate("resetCaption");
    }

    get zoomCaption(): string {
        return this.systemTexts.translate("zoomCaption");
    }

    get noImageCaption(): string {
        return this.systemTexts.translate("noImageCaption");
    }

    get rotateLeftLabel(): string {
        return this.systemTexts.translate("rotateLeftLabel");
    }

    get rotateRightLabel(): string {
        return this.systemTexts.translate("rotateRightLabel");
    }

    get grayscaleAriaLabel(): string {
        return this.systemTexts.translate("grayscaleAriaLabel");
    }

    get resetAriaLabel(): string {
        return this.systemTexts.translate("resetAriaLabel");
    }

    get zoomAriaLabel(): string {
        return this.systemTexts.translate("zoomAriaLabel");
    }

    get loadErrorMessage(): string {
        return this.systemTexts.translate("loadErrorMessage");
    }

    get cropAriaLabels(): CropAriaLabels {
        return cropAriaLabels(key => this.systemTexts.translate(key));
    }
}
