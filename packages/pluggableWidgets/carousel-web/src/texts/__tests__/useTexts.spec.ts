import { renderHook } from "@testing-library/react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { carouselTextDefaults } from "../system-texts.defaults";
import { useTexts } from "../useTexts";

describe("useTexts", () => {
    it("keeps the same service when a re-render brings the same texts", () => {
        const texts = mockTexts(carouselTextDefaults);
        const { result, rerender } = renderHook(props => useTexts(props.texts), { initialProps: { texts } });
        const first = result.current;

        rerender({ texts });

        expect(result.current).toBe(first);
    });

    it("translates with the new texts after they change", () => {
        const { result, rerender } = renderHook(props => useTexts(props.texts), {
            initialProps: { texts: mockTexts(carouselTextDefaults) }
        });
        expect(result.current.translate("nextSlideMessage")).toBe("Next slide");

        rerender({ texts: mockTexts(carouselTextDefaults, { nextSlideMessage: "Vertaald" }) });

        expect(result.current.translate("nextSlideMessage")).toBe("Vertaald");
    });

    it("falls back to the default texts when the runtime provides none", () => {
        const { result } = renderHook(() => useTexts(undefined));

        expect(result.current.translate("nextSlideMessage")).toBe("Next slide");
    });
});
