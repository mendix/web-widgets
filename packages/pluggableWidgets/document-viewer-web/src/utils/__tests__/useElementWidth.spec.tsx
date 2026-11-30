import { act, render } from "@testing-library/react";
import { ReactElement } from "react";
import { useElementWidth } from "../useElementWidth";

let observerCallback: ResizeObserverCallback | undefined;
const disconnect = jest.fn();

function resize(inlineSize: number): void {
    act(() =>
        observerCallback?.(
            [{ contentBoxSize: [{ inlineSize, blockSize: 100 }] } as unknown as ResizeObserverEntry],
            {} as ResizeObserver
        )
    );
}

function Probe({ enabled = true }: { enabled?: boolean }): ReactElement {
    const [ref, width] = useElementWidth<HTMLDivElement>(enabled);
    return (
        <div ref={ref} data-testid="probe">
            {width ?? "unknown"}
        </div>
    );
}

describe("useElementWidth", () => {
    const OriginalResizeObserver = window.ResizeObserver;

    beforeEach(() => {
        observerCallback = undefined;
        disconnect.mockClear();
        window.ResizeObserver = class {
            disconnect = disconnect;
            constructor(callback: ResizeObserverCallback) {
                observerCallback = callback;
            }
            observe(): void {}
            unobserve(): void {}
        } as unknown as typeof ResizeObserver;
    });

    afterEach(() => {
        window.ResizeObserver = OriginalResizeObserver;
    });

    it("reports the content width floored to whole pixels", () => {
        const { getByTestId } = render(<Probe />);
        expect(getByTestId("probe")).toHaveTextContent("unknown");

        resize(640.7);
        expect(getByTestId("probe")).toHaveTextContent("640");
    });

    it("keeps the last known width when the element is hidden", () => {
        const { getByTestId } = render(<Probe />);
        resize(640);
        resize(0);
        expect(getByTestId("probe")).toHaveTextContent("640");
    });

    it("ignores changes of 1px or less but follows larger ones", () => {
        const { getByTestId } = render(<Probe />);
        resize(640);
        resize(641);
        expect(getByTestId("probe")).toHaveTextContent("640");
        resize(642);
        expect(getByTestId("probe")).toHaveTextContent("642");
    });

    it("does not measure when disabled", () => {
        const { getByTestId } = render(<Probe enabled={false} />);
        expect(observerCallback).toBeUndefined();
        expect(getByTestId("probe")).toHaveTextContent("unknown");
    });

    it("stops observing on unmount", () => {
        const { unmount } = render(<Probe />);
        unmount();
        expect(disconnect).toHaveBeenCalled();
    });
});
