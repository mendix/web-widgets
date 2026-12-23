import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { useConst } from "@mendix/widget-plugin-mobx-kit/react/useConst";
import { optionSelectorTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../typings/CheckboxRadioSelectionProps";

type TextsProps = { texts?: SystemTexts<Translations> };

/**
 * Builds the texts service once per widget instance. The service reads `texts` through the gate
 * at the moment of the `translate` call, so it follows a language change without being rebuilt.
 */
export function useTexts(texts: SystemTexts<Translations> | undefined): SystemTexts<Translations> {
    const gate = useConst((): { props: TextsProps } => ({ props: { texts } }));
    gate.props = { texts };
    return useConst(() => new SystemTextsService<Translations>(gate, optionSelectorTextDefaults));
}
