import { makeAutoObservable } from "mobx";
import { PaginationTranslations } from "@mendix/widget-plugin-grid/components/Pagination";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { datagridTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../../../typings/DatagridProps";
import { MainGateProps } from "../../../../typings/MainGateProps";

export class TextsService {
    private readonly systemTexts: SystemTextsService<Translations>;

    constructor(private gate: DerivedPropsGate<MainGateProps>) {
        this.systemTexts = new SystemTextsService(gate, datagridTextDefaults);
        makeAutoObservable(this);
    }

    private get props(): MainGateProps {
        return this.gate.props;
    }

    get exportDialogLabel(): string {
        return this.systemTexts.translate("exportDialogLabel");
    }

    get cancelExportLabel(): string {
        return this.systemTexts.translate("cancelExportLabel");
    }

    get selectRowLabel(): string {
        return this.systemTexts.translate("selectRowLabel");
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

    get loadMoreButtonCaption(): string | undefined {
        return this.props.loadMoreButtonCaption?.value;
    }
}
