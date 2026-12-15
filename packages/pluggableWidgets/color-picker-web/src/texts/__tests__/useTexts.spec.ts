import { renderHook } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { colorPickerTextDefaults } from "../system-texts.defaults";
import { useTexts } from "../useTexts";

describe("useTexts", () => {
    it("keeps the same service when a re-render brings the same texts", () => {
        const texts = mockTexts(colorPickerTextDefaults);
        const { result, rerender } = renderHook(props => useTexts(props.texts), { initialProps: { texts } });
        const first = result.current;

        rerender({ texts });

        expect(result.current).toBe(first);
    });

    it("translates with the new texts after they change", () => {
        const { result, rerender } = renderHook(props => useTexts(props.texts), {
            initialProps: { texts: mockTexts(colorPickerTextDefaults) }
        });
        expect(result.current.translate("invalidFormatMessage")).toBe(
            "Invalid format, color value should be of format like {1}"
        );

        rerender({ texts: mockTexts(colorPickerTextDefaults, { invalidFormatMessage: "Vertaald" }) });

        expect(result.current.translate("invalidFormatMessage")).toBe("Vertaald");
    });

    it("falls back to the default texts when the runtime provides none", () => {
        const { result } = renderHook(() => useTexts(undefined));

        expect(result.current.translate("invalidFormatMessage")).toBe(
            "Invalid format, color value should be of format like {1}"
        );
    });
});
