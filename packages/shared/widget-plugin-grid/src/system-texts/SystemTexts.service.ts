import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { formatText, SystemTextDefaults, SystemTexts, TranslationsShape } from "./system-texts.model";

/**
 * Translates system texts of a widget.
 * App developers override system texts per widget instance in Studio Pro, and `texts.translate`
 * already returns the override, so the widget doesn't need an override mechanism of its own.
 * @injectable
 */
export class SystemTextsService<T extends TranslationsShape<T>> implements SystemTexts<T> {
    constructor(
        private gate: DerivedPropsGate<{ texts?: SystemTexts<T> }>,
        private defaults: Partial<SystemTextDefaults<T>> = {}
    ) {}

    /**
     * Returns the text for `key` in the current language.
     * Falls back to the default text, or to the key itself, when the runtime provides no `texts`,
     * which is the case in the Studio Pro design mode preview.
     */
    translate<K extends keyof T>(key: K, ...params: T[K]): string {
        const texts = this.gate.props.texts;
        if (typeof texts?.translate === "function") {
            return texts.translate(key, ...params);
        }
        return formatText(this.defaults[key] ?? String(key), params);
    }
}
