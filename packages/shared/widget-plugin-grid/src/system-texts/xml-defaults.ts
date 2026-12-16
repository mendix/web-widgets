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
