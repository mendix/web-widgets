import { fireEvent, render, screen } from "@testing-library/react";
import { ComponentType, createRef, HTMLAttributes, ReactElement } from "react";
import { connectHandleToValidation } from "../SliderHandleValidation";

function handle(props: HTMLAttributes<HTMLDivElement> = {}): ReactElement<HTMLAttributes<HTMLDivElement>> {
    return <div role="slider" aria-valuenow={5} tabIndex={0} {...props} />;
}

describe("connectHandleToValidation", () => {
    it("returns the handle unchanged without a message", () => {
        const node = handle();
        expect(connectHandleToValidation(node, undefined)).toBe(node);
    });

    it("marks the handle invalid and points it at the message", () => {
        render(connectHandleToValidation(handle(), "s1-validation-message"));

        const slider = screen.getByRole("slider");
        expect(slider.getAttribute("aria-invalid")).toBe("true");
        expect(slider.getAttribute("aria-describedby")).toBe("s1-validation-message");
        expect(slider.getAttribute("aria-valuenow")).toBe("5");
    });

    it("keeps the message when a tooltip sets or clears aria-describedby", () => {
        const connected = connectHandleToValidation(handle(), "s1-validation-message");
        const Handle = connected.type as ComponentType<HTMLAttributes<HTMLDivElement>>;
        const props = connected.props as HTMLAttributes<HTMLDivElement>;

        const { rerender } = render(<Handle {...props} aria-describedby="tooltip-1" />);
        expect(screen.getByRole("slider").getAttribute("aria-describedby")).toBe("tooltip-1 s1-validation-message");

        rerender(<Handle {...props} aria-describedby={undefined} />);
        expect(screen.getByRole("slider").getAttribute("aria-describedby")).toBe("s1-validation-message");
    });

    it("keeps the handle's ref and event handlers", () => {
        const ref = createRef<HTMLDivElement>();
        const onKeyDown = jest.fn();
        render(connectHandleToValidation(<div role="slider" ref={ref} onKeyDown={onKeyDown} />, "id"));

        const slider = screen.getByRole("slider");
        expect(ref.current).toBe(slider);
        fireEvent.keyDown(slider, { key: "ArrowUp" });
        expect(onKeyDown).toHaveBeenCalledTimes(1);
    });
});
