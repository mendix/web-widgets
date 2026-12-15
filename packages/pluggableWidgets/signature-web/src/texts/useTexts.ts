import { useMemo } from "react";
import { SystemTexts, SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { signatureTextDefaults } from "./system-texts.defaults";
import { Translations } from "../../typings/SignatureProps";

export function useTexts(texts: SystemTexts<Translations> | undefined): SystemTexts<Translations> {
    return useMemo(() => new SystemTextsService<Translations>({ props: { texts } }, signatureTextDefaults), [texts]);
}
