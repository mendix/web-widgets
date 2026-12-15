import { useMemo } from "react";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { colorPickerTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../typings/ColorPickerProps";

export function useTexts(texts: SystemTexts<Translations> | undefined): SystemTexts<Translations> {
    return useMemo(() => new SystemTextsService<Translations>({ props: { texts } }, colorPickerTextDefaults), [texts]);
}
