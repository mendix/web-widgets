import { formatText, SystemTextDefaults, SystemTexts, TranslationsShape } from "./system-texts.model";

/**
 * Test double of the `texts` prop. Returns `defaults[key]`, or the override for that key,
 * with `{n}` placeholders replaced by the positional parameters.
 */
export function mockTexts<T extends TranslationsShape<T>>(
    defaults: SystemTextDefaults<T>,
    overrides?: Partial<SystemTextDefaults<T>>
): SystemTexts<T> {
    const texts: SystemTextDefaults<T> = { ...defaults, ...overrides };
    return {
        translate: (key, ...params) => formatText(texts[key], params)
    };
}
