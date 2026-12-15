import { renderHook } from "@testing-library/react";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { treeNodeTextDefaults } from "../system-texts.defaults";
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
        const texts = mockTexts(treeNodeTextDefaults);
        const { result, rerender } = renderHook(props => useTexts(props.texts), { initialProps: { texts } });
        const first = result.current;

        rerender({ texts });
        rerender({ texts: mockTexts(treeNodeTextDefaults, { noDataMessage: "Vertaald" }) });

        expect(SystemTextsService).toHaveBeenCalledTimes(1);
        expect(result.current).toBe(first);
    });

    it("translates with the new texts after they change", () => {
        const { result, rerender } = renderHook(props => useTexts(props.texts), {
            initialProps: { texts: mockTexts(treeNodeTextDefaults) }
        });
        expect(result.current.translate("noDataMessage")).toBe("No data available");

        rerender({ texts: mockTexts(treeNodeTextDefaults, { noDataMessage: "Vertaald" }) });

        expect(result.current.translate("noDataMessage")).toBe("Vertaald");
    });

    it("falls back to the default texts when the runtime provides none", () => {
        const { result } = renderHook(() => useTexts(undefined));

        expect(result.current.translate("noDataMessage")).toBe("No data available");
    });
});
