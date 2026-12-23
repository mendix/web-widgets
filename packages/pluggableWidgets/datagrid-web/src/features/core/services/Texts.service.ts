import { makeAutoObservable } from "mobx";
import { PaginationTranslations } from "@mendix/widget-plugin-grid/components/Pagination";
import { SelectionCounterTexts } from "@mendix/widget-plugin-grid/core/models/selection.model";
import { SelectAllTexts } from "@mendix/widget-plugin-grid/select-all/select-all.model";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { datagridTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../../../typings/DatagridProps";
import { MainGateProps } from "../../../../typings/MainGateProps";

export class TextsService implements SelectionCounterTexts, SelectAllTexts {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(gate: DerivedPropsGate<MainGateProps>) {
        this.systemTexts = new SystemTextsService(gate, datagridTextDefaults);
        makeAutoObservable(this);
    }

    get exportDialogLabel(): string {
        return this.systemTexts.translate("exportDialogLabel");
    }

    get cancelExportLabel(): string {
        return this.systemTexts.translate("cancelExportLabel");
    }

    selectRowAriaLabel(rowNumber: number): string {
        return this.systemTexts.translate("selectRowAriaLabel", [`${rowNumber}`]);
    }

    get selectAllRowsLabel(): string {
        return this.systemTexts.translate("selectAllRowsLabel");
    }

    get singleSelectionColumnLabel(): string {
        return this.systemTexts.translate("singleSelectionColumnLabel");
    }

    get selectingAllLabel(): string {
        return this.systemTexts.translate("selectingAllLabel");
    }

    get cancelSelectionLabel(): string {
        return this.systemTexts.translate("cancelSelectionLabel");
    }

    get headerAriaLabel(): string {
        return this.systemTexts.translate("filterSectionTitle");
    }

    get pagination(): SystemTexts<PaginationTranslations> {
        return this.systemTexts;
    }

    get columnSelectorLabel(): string {
        return this.systemTexts.translate("columnSelectorLabel");
    }

    sortColumnAriaLabel(columnCaption: string): string {
        return this.systemTexts.translate("sortColumnAriaLabel", [columnCaption]);
    }

    get loadMoreButtonCaption(): string {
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

    get selectAllText(): string {
        return this.systemTexts.translate("selectAllText");
    }

    selectAllCountText(totalCount: number): string {
        return this.systemTexts.translate("selectAllTemplate", [`${totalCount}`]);
    }

    allSelectedCountText(selectedCount: number): string {
        return this.systemTexts.translate("allSelectedText", [`${selectedCount}`]);
    }
}
