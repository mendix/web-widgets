import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { FunctionComponent } from "react";
import Circle from "../Circle/Circle";
import { ProgressCircle } from "../ProgressCircle";

const mockedAnimate = jest.fn();

jest.mock("../Circle/Circle", () => {
    const originalModule = jest.requireActual("../Circle/Circle");
    return jest.fn().mockImplementation(() => ({
        ...originalModule,
        path: {
            className: {
                baseVal: ""
            }
        },
        animate: mockedAnimate,
        destroy: jest.fn()
    }));
});

function renderProgressCircle(props = {}): ReturnType<typeof render> {
    const defaultProps = {
        currentValue: 23,
        minValue: 0,
        maxValue: 100,
        onClick: jest.fn(),
        label: "23%",
        class: ""
    };
    return render(<ProgressCircle {...defaultProps} {...props} />);
}

describe("ProgressCircle", () => {
    it("renders the structure correctly", () => {
        renderProgressCircle();
        expect(screen.getByText("23%")).toBeInTheDocument();
    });

    it("renders the progressbar Circle", () => {
        renderProgressCircle();
        expect(Circle).toHaveBeenCalled();
        expect(mockedAnimate).toHaveBeenCalledWith(0.23);
    });

    it("triggers an event when a clickable progress bar is clicked", async () => {
        const user = userEvent.setup();
        const onClickSpy = jest.fn();
        renderProgressCircle({ onClick: onClickSpy });
        await user.click(screen.getByText("23%"));
        expect(onClickSpy).toHaveBeenCalled();
    });

    it("handles a different range", () => {
        renderProgressCircle({ currentValue: 40, minValue: 20, maxValue: 100, label: "25%", onClick: undefined });
        expect(mockedAnimate).toHaveBeenCalledWith(0.25);
        expect(screen.getByText("25%")).toBeInTheDocument();
    });

    it("clamps a current value lower than the minimum value to 0% progress", () => {
        renderProgressCircle({ currentValue: -20, minValue: 20, maxValue: 100, label: "0%", onClick: undefined });
        expect(mockedAnimate).toHaveBeenCalledWith(0);
        expect(screen.getByText("0%"))?.toBeInTheDocument();
    });

    it("clamps a current value higher than the maximum value to 100% progress", () => {
        renderProgressCircle({ currentValue: 102, minValue: 20, maxValue: 100, label: "100%", onClick: undefined });
        expect(mockedAnimate).toHaveBeenCalledWith(1);
        expect(screen.getByText("100%"))?.toBeInTheDocument();
    });

    describe("when values above the maximum are allowed", () => {
        it("keeps the circle full and shows no error", () => {
            renderProgressCircle({ currentValue: 120, maxValue: 100, label: "120%", allowValueAboveMax: true });
            expect(mockedAnimate).toHaveBeenCalledWith(1);
            expect(screen.getByText("120%")).toBeInTheDocument();
            expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        });

        it("adds the overflow class only when the value is above the maximum", () => {
            const { container, rerender } = renderProgressCircle({ currentValue: 120, allowValueAboveMax: true });
            expect(container.firstChild).toHaveClass("widget-progress-circle-overflow");
            rerender(
                <ProgressCircle
                    currentValue={80}
                    minValue={0}
                    maxValue={100}
                    onClick={undefined}
                    label=""
                    class=""
                    allowValueAboveMax
                />
            );
            expect(container.firstChild).not.toHaveClass("widget-progress-circle-overflow");
        });

        it("does not add the overflow class when the range is empty", () => {
            const { container } = renderProgressCircle({
                currentValue: 150,
                minValue: 100,
                maxValue: 100,
                allowValueAboveMax: true
            });
            expect(container.firstChild).not.toHaveClass("widget-progress-circle-overflow");
        });

        it("still shows an error for a value below the minimum", () => {
            renderProgressCircle({ currentValue: -1, label: undefined, allowValueAboveMax: true });
            expect(screen.getByRole("alert")).toHaveTextContent(
                "Error in progress circle values: The progress value is lower than the minimum value."
            );
        });
    });

    it("is not clickable when there is no onClick handler provided", () => {
        renderProgressCircle({ onClick: undefined, label: undefined, currentValue: -1 });
        const labelContainer = document.querySelector(".progress-circle-label-container");
        expect(labelContainer).not.toHaveClass("widget-progress-circle-clickable");
    });

    describe("shows a runtime error Alert", () => {
        it("when the current value is lower than the minimum value", () => {
            renderProgressCircle({ currentValue: -1, minValue: 0, maxValue: 100, label: undefined });
            const alert = screen.getByRole("alert");
            expect(alert).toBeInTheDocument();
            expect(alert).toHaveTextContent(
                "Error in progress circle values: The progress value is lower than the minimum value."
            );
        });

        it("when the current value is higher than the maximum value", () => {
            renderProgressCircle({ currentValue: 200, minValue: 0, maxValue: 100, label: undefined });
            const alert = screen.getByRole("alert");
            expect(alert).toBeInTheDocument();
            expect(alert).toHaveTextContent(
                "Error in progress circle values: The progress value is higher than the maximum value."
            );
        });

        it("when the range of the progress bar is negative", () => {
            renderProgressCircle({ currentValue: 50, minValue: 100, maxValue: 0, label: undefined });
            const alert = screen.getByRole("alert");
            expect(alert).toBeInTheDocument();
            expect(alert).toHaveTextContent(
                "Error in progress circle values: The maximum value is lower than the minimum value."
            );
        });
    });

    describe("the label of the progressbar", () => {
        it("should accept static text", () => {
            renderProgressCircle({ currentValue: 50, minValue: 0, maxValue: 100, label: "This is a static text" });
            expect(screen.getByText("This is a static text")).toBeInTheDocument();
        });

        it("should accept a component", () => {
            const RandomComponent: FunctionComponent<any> = () => <div>This is a random component</div>;
            render(
                <ProgressCircle
                    currentValue={50}
                    minValue={0}
                    maxValue={100}
                    onClick={jest.fn()}
                    label={<RandomComponent />}
                    class=""
                />
            );
            expect(screen.getByText("This is a random component")).toBeInTheDocument();
        });

        it("should accept nothing", () => {
            renderProgressCircle({ currentValue: 50, minValue: 0, maxValue: 100, label: null });
            // Should not find any label text
            const labelContainer = document.querySelector(".progress-circle-label-container");
            expect(labelContainer?.textContent).toBe("");
        });
    });
    describe("accessibility", () => {
        it("exposes the circle as a progressbar with its range and value", () => {
            renderProgressCircle({ minValue: 0, maxValue: 200, currentValue: 50 });
            const progressbar = screen.getByRole("progressbar");
            expect(progressbar).toHaveAttribute("aria-valuemin", "0");
            expect(progressbar).toHaveAttribute("aria-valuemax", "200");
            expect(progressbar).toHaveAttribute("aria-valuenow", "50");
        });

        it("reports the new value after the value changes", () => {
            const { rerender } = renderProgressCircle({ currentValue: 50 });
            rerender(
                <ProgressCircle currentValue={80} minValue={0} maxValue={100} onClick={undefined} label="" class="" />
            );
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "80");
        });

        it("is named by the aria label", () => {
            renderProgressCircle({ ariaLabel: "Upload progress" });
            expect(screen.getByRole("progressbar", { name: "Upload progress" })).toBeInTheDocument();
        });

        it("has no name when no aria label is given", () => {
            renderProgressCircle();
            expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-label");
        });

        it("reports the value text", () => {
            renderProgressCircle({ valueText: "3 of 10 files" });
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 10 files");
        });

        it("has no value text when none is given", () => {
            renderProgressCircle();
            expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");
        });

        it("reports a value above the maximum as the maximum", () => {
            renderProgressCircle({ minValue: 0, maxValue: 100, currentValue: 150 });
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
        });

        it("reports a value above the maximum as the maximum when values above the maximum are allowed", () => {
            renderProgressCircle({ minValue: 0, maxValue: 100, currentValue: 150, allowValueAboveMax: true });
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
        });

        it("reports a value below the minimum as the minimum", () => {
            renderProgressCircle({ minValue: 10, maxValue: 100, currentValue: 5 });
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "10");
        });

        it("reports no range or value when the maximum is lower than the minimum", () => {
            renderProgressCircle({ minValue: 100, maxValue: 10, currentValue: 50, valueText: "50%" });
            const progressbar = screen.getByRole("progressbar");
            expect(progressbar).not.toHaveAttribute("aria-valuemin");
            expect(progressbar).not.toHaveAttribute("aria-valuemax");
            expect(progressbar).not.toHaveAttribute("aria-valuenow");
            expect(progressbar).not.toHaveAttribute("aria-valuetext");
        });

        it("reports no value while loading", () => {
            renderProgressCircle({ isLoading: true, valueText: "0%" });
            const progressbar = screen.getByRole("progressbar");
            expect(progressbar).toHaveAttribute("aria-valuemin", "0");
            expect(progressbar).toHaveAttribute("aria-valuemax", "100");
            expect(progressbar).not.toHaveAttribute("aria-valuenow");
            expect(progressbar).not.toHaveAttribute("aria-valuetext");
        });

        it("keeps the error alert outside the progressbar", () => {
            renderProgressCircle({ currentValue: 150 });
            expect(screen.getByRole("progressbar")).not.toContainElement(screen.getByRole("alert"));
        });
    });
});
