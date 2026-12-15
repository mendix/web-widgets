import { useEffect } from "react";
import { SystemTexts } from "@mendix/widget-plugin-grid/system-texts/main";
import { GateProvider } from "@mendix/widget-plugin-mobx-kit/GateProvider";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import { TextsService } from "./Texts.service";
import { Translations } from "../../typings/DatagridDropdownFilterProps";

type TextsProps = { texts?: SystemTexts<Translations> };

export function useTextsService(props: TextsProps): TextsService {
    const gp = useConst(() => new GateProvider<TextsProps>(props));
    useEffect(() => gp.setProps(props));
    return useConst(() => new TextsService(gp.gate));
}
