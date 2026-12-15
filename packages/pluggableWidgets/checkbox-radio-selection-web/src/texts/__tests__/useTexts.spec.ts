import { renderHook } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { optionSelectorTextDefaults } from "../system-texts.defaults";
import { useTexts } from "../useTexts";

describe("useTexts", () => {
    it("keeps the same service when a re-render brings the same texts", () => {
        const texts = mockTexts(optionSelectorTextDefaults);
        const { result, rerender } = renderHook(props => useTexts(props.texts), { initialProps: { texts } });
        const first = result.current;

        rerender({ texts });

        expect(result.current).toBe(first);
    });

    it("translates with the new texts after they change", () => {
        const { result, rerender } = renderHook(props => useTexts(props.texts), {
            initialProps: { texts: mockTexts(optionSelectorTextDefaults) }
        });
        expect(result.current.translate("noOptionsText")).toBe("No options available");

        rerender({ texts: mockTexts(optionSelectorTextDefaults, { noOptionsText: "Vertaald" }) });

        expect(result.current.translate("noOptionsText")).toBe("Vertaald");
    });

    it("falls back to the default texts when the runtime provides none", () => {
        const { result } = renderHook(() => useTexts(undefined));

        expect(result.current.translate("noOptionsText")).toBe("No options available");
    });
});
