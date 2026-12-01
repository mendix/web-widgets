import { observable } from "mobx";
import { SystemTexts } from "../system-texts.model";
import { SystemTextsService } from "../SystemTexts.service";

interface Translations {
    filterSectionTitle: [];
    selectedCount: [params: [count: string]];
    pageOf: [params: [page: string, total: string]];
}

const defaults = {
    filterSectionTitle: "Filters",
    selectedCount: "{1} items selected",
    pageOf: "Page {1} of {2}"
};

function runtimeTexts(texts: Record<keyof Translations, string>): SystemTexts<Translations> {
    return {
        translate: (key, ...params) => {
            const [values = []] = params as [string[]?];
            return values.reduce((text, value, i) => text.replace(`{${i + 1}}`, value), texts[key]);
        }
    };
}

describe("SystemTextsService", () => {
    it("returns the text from the runtime, including overrides set in Studio Pro", () => {
        const texts = runtimeTexts({ ...defaults, filterSectionTitle: "Filteren" });
        const service = new SystemTextsService<Translations>({ props: { texts } }, defaults);

        expect(service.translate("filterSectionTitle")).toBe("Filteren");
    });

    it("passes positional parameters to the runtime", () => {
        const texts = runtimeTexts({ ...defaults, pageOf: "Pagina {1} van {2}" });
        const service = new SystemTextsService<Translations>({ props: { texts } }, defaults);

        expect(service.translate("pageOf", ["2", "7"])).toBe("Pagina 2 van 7");
    });

    it("follows texts when the gate props change", () => {
        const gate = observable({ props: { texts: runtimeTexts(defaults) } }, { props: observable.ref });
        const service = new SystemTextsService<Translations>(gate, defaults);
        expect(service.translate("filterSectionTitle")).toBe("Filters");

        gate.props = { texts: runtimeTexts({ ...defaults, filterSectionTitle: "Filteren" }) };

        expect(service.translate("filterSectionTitle")).toBe("Filteren");
    });

    describe("when the runtime provides no texts (design mode preview)", () => {
        it("returns the default text", () => {
            const service = new SystemTextsService<Translations>({ props: {} }, defaults);

            expect(service.translate("filterSectionTitle")).toBe("Filters");
        });

        it("fills positional parameters into the default text", () => {
            const service = new SystemTextsService<Translations>({ props: {} }, defaults);

            expect(service.translate("selectedCount", ["3"])).toBe("3 items selected");
            expect(service.translate("pageOf", ["2", "7"])).toBe("Page 2 of 7");
        });

        it("returns the key when there is no default text", () => {
            const service = new SystemTextsService<Translations>({ props: {} });

            expect(service.translate("filterSectionTitle")).toBe("filterSectionTitle");
        });
    });
});
