/**
 * Shape of the `Translations` interface that pluggable-widgets-tools generates
 * from a widget's `<systemProperty key="Text">`: each key maps to the tuple of
 * arguments that follow the key in `translate`.
 */
export type TranslationsShape<T> = { [K in keyof T]: unknown[] };

/** The `texts` prop that the Mendix runtime passes to a widget with system texts. */
export interface SystemTexts<T extends TranslationsShape<T>> {
    translate<K extends keyof T>(key: K, ...params: T[K]): string;
}

/** Text per system text key, for example the `en_US` translations declared in the widget XML. */
export type SystemTextDefaults<T> = { [K in keyof T]: string };

/**
 * Replaces `{1}`, `{2}`, ... in `template` with the positional parameters,
 * the same placeholders that system text translations use.
 * Placeholders without a matching parameter are kept as is.
 */
export function formatText(template: string, params: readonly unknown[] = []): string {
    const [values] = params;
    if (!Array.isArray(values)) {
        return template;
    }
    return template.replace(/\{(\d+)\}/g, (placeholder, position: string) => {
        const value = values[Number(position) - 1];
        return typeof value === "string" ? value : placeholder;
    });
}
