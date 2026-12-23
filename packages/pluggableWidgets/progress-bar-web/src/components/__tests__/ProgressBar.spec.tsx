import "@testing-library/jest-dom";
import { render, RenderResult, screen } from "@testing-library/react";
import userEvent, { UserEvent } from "@testing-library/user-event";
import { ReactElement } from "react";
import { ProgressBar, ProgressBarProps } from "../ProgressBar";

describe("Progress bar", () => {
    const onClickSpy = jest.fn();
    const progress = 23;
    let user: UserEvent;

    function renderProgressBar(props: Partial<ProgressBarProps> = {}): RenderResult {
        return render(
            <ProgressBar
                currentValue={progress}
                minValue={0}
                maxValue={100}
                onClick={onClickSpy}
                label={`${progress}%`}
                class=""
                {...props}
            />
        );
    }

    beforeEach(() => {
        user = userEvent.setup();
    });

    it("has progress bar structure", () => {
        const progressBar = renderProgressBar();
        expect(progressBar.asFragment()).toMatchSnapshot();
    });

    it("shows a positive progress", () => {
        const { container } = renderProgressBar();
        expect(container.querySelector(".progress-bar")).toHaveStyle({ width: "23%" });
    });

    it("triggers an event when a clickable progress bar is clicked", async () => {
        const { container } = renderProgressBar();
        const progressElement = container.querySelector(".progress");
        expect(progressElement?.className.includes("widget-progress-bar-clickable")).toBe(true);
        await user.click(progressElement!);
        expect(onClickSpy).toHaveBeenCalledTimes(1);
    });

    it("handles a different range", () => {
        const { container } = renderProgressBar({ minValue: 20, maxValue: 30 });
        // 23 on a range from 20 to 30 is 30% progress.
        expect(container.querySelector(".progress-bar")).toHaveStyle({ width: "30%" });
    });

    it("clamps a current value lower than the minimum value to 0% progress", () => {
        const { container } = renderProgressBar({ currentValue: -20 });
        expect(container.querySelector(".progress-bar")).toHaveStyle({ width: "0%" });
    });

    it("clamps a current value higher than the maximum value to 100% progress", () => {
        const { container } = renderProgressBar({ currentValue: 110 });
        expect(container.querySelector(".progress-bar")).toHaveStyle({ width: "100%" });
    });

    it("is not clickable when there is no onClick handler provided", () => {
        const { container } = renderProgressBar({ currentValue: 50, onClick: undefined });
        expect(container.querySelector(".progress")?.className.includes("widget-progress-bar-clickable")).toBe(false);
    });

    describe("shows a runtime error Alert", () => {
        it("when the current value is lower than the minimum value", () => {
            const { container } = renderProgressBar({ currentValue: -20 });
            const alert = container.querySelector(".alert-danger");
            expect(alert).toBeInTheDocument();
            expect(alert?.textContent).toBe(
                "Error in progress bar values: The progress value is lower than the minimum value."
            );
        });

        it("when the current value is higher than the maximum value", () => {
            const { container } = renderProgressBar({ currentValue: 110 });
            const alert = container.querySelector(".alert-danger");
            expect(alert).toBeInTheDocument();
            expect(alert?.textContent).toBe(
                "Error in progress bar values: The progress value is higher than the maximum value."
            );
        });

        it("when the range of the progress bar is negative", () => {
            const { container } = renderProgressBar({ minValue: 40, maxValue: 30, currentValue: 50 });
            const alert = container.querySelector(".alert-danger");
            expect(alert).toBeInTheDocument();
            expect(alert?.textContent).toBe(
                "Error in progress bar values: The maximum value is lower than the minimum value."
            );
        });
    });

    describe("the label of the progressbar", () => {
        const RandomComponent = (): ReactElement => <div>This is a random component</div>;
        const progressBarSmallClassName = "progress-bar-small";

        it("should accept static text", () => {
            const { container } = renderProgressBar({ label: "This is your progress" });
            expect(container.textContent).toBe("This is your progress");
        });

        it("should accept a component", () => {
            const { container, getByText } = renderProgressBar({ label: <RandomComponent /> });
            expect(getByText("This is a random component")).toBeInTheDocument();
            expect(container.textContent).toContain("This is a random component");
        });

        it("should accept nothing", () => {
            const { container } = renderProgressBar({ label: null });
            // Should not render any label text
            // Remove whitespace for strict check
            expect(container.textContent?.trim()).toHaveLength(0);
        });

        it("has a tooltip with the label text when the size is small and label type is textual", () => {
            const { container } = renderProgressBar({
                label: "This is a label text",
                class: progressBarSmallClassName
            });
            const label = container.querySelector(".progress-bar");
            expect(label).toHaveAttribute("title", "This is a label text");
        });

        it("does not have a tooltip nor a label when the size is small and label type is custom", () => {
            const { container } = renderProgressBar({
                label: <RandomComponent />,
                class: progressBarSmallClassName
            });
            const label = container.querySelector(".progress-bar");
            expect(label).not.toHaveAttribute("title");
        });
    });
    describe("accessibility", () => {
        it("exposes the bar as a progressbar with its range and value", () => {
            renderProgressBar({ minValue: 0, maxValue: 200, currentValue: 50, label: null });
            const progressbar = screen.getByRole("progressbar");
            expect(progressbar).toHaveAttribute("aria-valuemin", "0");
            expect(progressbar).toHaveAttribute("aria-valuemax", "200");
            expect(progressbar).toHaveAttribute("aria-valuenow", "50");
        });

        it("reports the new value after the value changes", () => {
            const { rerender } = renderProgressBar({ currentValue: 50 });
            rerender(
                <ProgressBar currentValue={80} minValue={0} maxValue={100} onClick={undefined} label={null} class="" />
            );
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "80");
        });

        it("is named by the aria label", () => {
            renderProgressBar({ ariaLabel: "Upload progress" });
            expect(screen.getByRole("progressbar", { name: "Upload progress" })).toBeInTheDocument();
        });

        it("has no name when no aria label is given", () => {
            renderProgressBar();
            expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-label");
        });

        it("reports the value text", () => {
            renderProgressBar({ valueText: "3 of 10 files" });
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 10 files");
        });

        it("has no value text when none is given", () => {
            renderProgressBar({ label: <span>custom</span> });
            expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");
        });

        it("reports a value above the maximum as the maximum", () => {
            renderProgressBar({ minValue: 0, maxValue: 100, currentValue: 150 });
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
        });

        it("reports a value below the minimum as the minimum", () => {
            renderProgressBar({ minValue: 10, maxValue: 100, currentValue: 5 });
            expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "10");
        });

        it("reports no range or value when the maximum is lower than the minimum", () => {
            renderProgressBar({ minValue: 100, maxValue: 10, currentValue: 50, valueText: "50%" });
            const progressbar = screen.getByRole("progressbar");
            expect(progressbar).not.toHaveAttribute("aria-valuemin");
            expect(progressbar).not.toHaveAttribute("aria-valuemax");
            expect(progressbar).not.toHaveAttribute("aria-valuenow");
            expect(progressbar).not.toHaveAttribute("aria-valuetext");
        });

        it("reports no value while loading", () => {
            renderProgressBar({ isLoading: true, valueText: "0%" });
            const progressbar = screen.getByRole("progressbar");
            expect(progressbar).toHaveAttribute("aria-valuemin", "0");
            expect(progressbar).toHaveAttribute("aria-valuemax", "100");
            expect(progressbar).not.toHaveAttribute("aria-valuenow");
            expect(progressbar).not.toHaveAttribute("aria-valuetext");
        });

        it("keeps the error alert outside the progressbar", () => {
            const { container } = renderProgressBar({ currentValue: 150 });
            const alert = container.querySelector(".alert-danger");
            expect(alert).toBeInTheDocument();
            expect(screen.getByRole("progressbar")).not.toContainElement(alert as HTMLElement);
        });
    });
});
