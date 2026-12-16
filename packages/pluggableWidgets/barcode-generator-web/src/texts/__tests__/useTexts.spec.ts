import { renderHook } from "@testing-library/react";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { barcodeGeneratorTextDefaults } from "../system-texts.defaults";
import { useTexts } from "../useTexts";

jest.mock("@mendix/widget-plugin-grid/system-texts/main", () => {
    const actual = jest.requireActual("@mendix/widget-plugin-grid/system-texts/main");
    return {
        ...actual,
        SystemTextsService: jest.fn(
            (...args: ConstructorParameters<typeof actual.SystemTextsService>) => new actual.SystemTextsService(...args)
        )
    };
});

describe("useTexts", () => {
    it("builds the texts service once per widget instance", () => {
        jest.mocked(SystemTextsService).mockClear();
        const texts = mockTexts(barcodeGeneratorTextDefaults);
        const { result, rerender } = renderHook(props => useTexts(props.texts), { initialProps: { texts } });
        const first = result.current;

        rerender({ texts });
        rerender({ texts: mockTexts(barcodeGeneratorTextDefaults, { emptyMessage: "Vertaald" }) });

        expect(SystemTextsService).toHaveBeenCalledTimes(1);
        expect(result.current).toBe(first);
    });

    it("translates with the new texts after they change", () => {
        const { result, rerender } = renderHook(props => useTexts(props.texts), {
            initialProps: { texts: mockTexts(barcodeGeneratorTextDefaults) }
        });
        expect(result.current.translate("emptyMessage")).toBe("No barcode value provided");

        rerender({ texts: mockTexts(barcodeGeneratorTextDefaults, { emptyMessage: "Vertaald" }) });

        expect(result.current.translate("emptyMessage")).toBe("Vertaald");
    });

    it("falls back to the default texts when the runtime provides none", () => {
        const { result } = renderHook(() => useTexts(undefined));

        expect(result.current.translate("emptyMessage")).toBe("No barcode value provided");
    });
});
