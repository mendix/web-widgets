/**
 * Reads the translations of the widget's own system texts from the widget XML.
 * Needs a DOM environment (`DOMParser`); meant for tests that keep a widget's
 * default texts in sync with its XML.
 */
export function readSystemTextsFromXml(xml: string, lang = "en_US"): Record<string, string> {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const result: Record<string, string> = {};
    for (const text of Array.from(doc.querySelectorAll('systemProperty[key="Text"] > text'))) {
        const key = text.getAttribute("key");
        const translation = text.querySelector(`translations > translation[lang="${lang}"]`);
        if (key && translation) {
            result[key] = translation.textContent ?? "";
        }
    }
    return result;
}

/**
 * Reads which removed widget property each system text replaces, from the
 * `replaces` attribute of its `<text>` in the widget XML. Studio Pro keeps the
 * values an app set on a replaced property as overrides when it updates the
 * widget (Mendix 11.18 and newer). Needs a DOM environment (`DOMParser`).
 *
 * @returns the replaced property key mapped to the key of the system text that replaces it
 */
export function readSystemTextReplacementsFromXml(xml: string): Record<string, string> {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const result: Record<string, string> = {};
    for (const text of Array.from(doc.querySelectorAll('systemProperty[key="Text"] > text[replaces]'))) {
        const key = text.getAttribute("key");
        const replaces = text.getAttribute("replaces");
        if (key && replaces) {
            result[replaces] = key;
        }
    }
    return result;
}
