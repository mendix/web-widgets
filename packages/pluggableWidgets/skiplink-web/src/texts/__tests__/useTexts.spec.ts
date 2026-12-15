import { renderHook } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { skipLinkTextDefaults } from "../system-texts.defaults";
import { useTexts } from "../useTexts";

describe("useTexts", () => {
    it("keeps the same service when a re-render brings the same texts", () => {
        const texts = mockTexts(skipLinkTextDefaults);
        const { result, rerender } = renderHook(props => useTexts(props.texts), { initialProps: { texts } });
        const first = result.current;

        rerender({ texts });

        expect(result.current).toBe(first);
    });

    it("translates with the new texts after they change", () => {
        const { result, rerender } = renderHook(props => useTexts(props.texts), {
            initialProps: { texts: mockTexts(skipLinkTextDefaults) }
        });
        expect(result.current.translate("linkText")).toBe("Skip to main content");

        rerender({ texts: mockTexts(skipLinkTextDefaults, { linkText: "Naar inhoud" }) });

        expect(result.current.translate("linkText")).toBe("Naar inhoud");
    });

    it("falls back to the default texts when the runtime provides none", () => {
        const { result } = renderHook(() => useTexts(undefined));

        expect(result.current.translate("linkText")).toBe("Skip to main content");
    });
});
