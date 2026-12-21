/**
 * @jest-environment jsdom
 */
import { mockTexts, readSystemTextReplacementsFromXml, readSystemTextsFromXml } from "../testing";

interface Translations {
    filterSectionTitle: [];
    selectedCount: [params: [count: string]];
}

const defaults = { filterSectionTitle: "Filters", selectedCount: "{1} selected" };

describe("mockTexts", () => {
    it("returns default texts with parameters filled in", () => {
        const texts = mockTexts<Translations>(defaults);

        expect(texts.translate("filterSectionTitle")).toBe("Filters");
        expect(texts.translate("selectedCount", ["4"])).toBe("4 selected");
    });

    it("returns overrides for the overridden keys only", () => {
        const texts = mockTexts<Translations>(defaults, { filterSectionTitle: "Filteren" });

        expect(texts.translate("filterSectionTitle")).toBe("Filteren");
        expect(texts.translate("selectedCount", ["4"])).toBe("4 selected");
    });
});

describe("widget XML readers", () => {
    const xml = `<?xml version="1.0" encoding="utf-8"?>
<widget id="com.example.Widget" xmlns="http://www.mendix.com/widget/1.0/">
    <properties>
        <propertyGroup caption="General">
            <property key="caption" type="string">
                <caption>Caption</caption>
                <translations><translation lang="en_US">Not a system text</translation></translations>
            </property>
            <systemProperty key="Text">
                <text key="filterSectionTitle">
                    <caption>Filter section</caption>
                    <translations>
                        <translation lang="en_US">Filters</translation>
                        <translation lang="nl_NL">Filteren</translation>
                    </translations>
                </text>
                <text key="selectedCount" replaces="selectedCountTemplate">
                    <caption>Selected count</caption>
                    <translations>
                        <translation lang="en_US">{1} selected</translation>
                        <translation lang="nl_NL">{1} geselecteerd</translation>
                    </translations>
                    <parameters><parameter caption="Count" /></parameters>
                </text>
                <externalTexts widgetId="mendix.textbox.TextBox" />
            </systemProperty>
        </propertyGroup>
    </properties>
</widget>`;

    it("readSystemTextsFromXml reads the en_US texts of the widget's own system texts", () => {
        expect(readSystemTextsFromXml(xml)).toEqual({
            filterSectionTitle: "Filters",
            selectedCount: "{1} selected"
        });
    });

    it("readSystemTextsFromXml reads the texts of the given language", () => {
        expect(readSystemTextsFromXml(xml, "nl_NL")).toEqual({
            filterSectionTitle: "Filteren",
            selectedCount: "{1} geselecteerd"
        });
    });

    it("readSystemTextReplacementsFromXml maps each replaced property to the system text that replaces it", () => {
        expect(readSystemTextReplacementsFromXml(xml)).toEqual({ selectedCountTemplate: "selectedCount" });
    });
});
