import { renderHook } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { barcodeGeneratorTextDefaults } from "../system-texts.defaults";
import { useTexts } from "../useTexts";

describe("useTexts", () => {
    it("keeps the same service when a re-render brings the same texts", () => {
        const texts = mockTexts(barcodeGeneratorTextDefaults);
        const { result, rerender } = renderHook(props => useTexts(props.texts), { initialProps: { texts } });
        const first = result.current;

        rerender({ texts });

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
