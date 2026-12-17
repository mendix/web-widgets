import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Big } from "big.js";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { ProgressBarContainerProps } from "../../typings/ProgressBarProps";
import { ProgressBar } from "../ProgressBar";

function props(overrides: Partial<ProgressBarContainerProps> = {}): ProgressBarContainerProps {
    return {
        name: "progressBar1",
        class: "",
        type: "static",
        staticCurrentValue: 50,
        staticMinValue: 0,
        staticMaxValue: 200,
        showLabel: false,
        labelType: "text",
        ...overrides
    };
}

describe("Progress bar container accessibility", () => {
    it("is named by the aria label", () => {
        render(<ProgressBar {...props({ ariaLabel: dynamic.available("Upload progress") })} />);
        expect(screen.getByRole("progressbar", { name: "Upload progress" })).toBeInTheDocument();
    });

    it("follows a changed aria label", () => {
        const { rerender } = render(<ProgressBar {...props({ ariaLabel: dynamic.available("Upload progress") })} />);
        rerender(<ProgressBar {...props({ ariaLabel: dynamic.available("Download progress") })} />);
        expect(screen.getByRole("progressbar", { name: "Download progress" })).toBeInTheDocument();
    });

    it("has no name when the aria label is empty", () => {
        render(<ProgressBar {...props({ ariaLabel: dynamic.available("") })} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-label");
    });

    it("reports a text label as value text", () => {
        render(<ProgressBar {...props({ showLabel: true, labelText: dynamic.available("3 of 10 files") })} />);
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 10 files");
    });

    it("reports a percentage label as value text", () => {
        render(<ProgressBar {...props({ showLabel: true, labelType: "percentage" })} />);
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "25%");
    });

    it("has no value text for a custom label", () => {
        render(<ProgressBar {...props({ showLabel: true, labelType: "custom", customLabel: <span>custom</span> })} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");
    });

    it("has no value text when the label is hidden", () => {
        render(<ProgressBar {...props({ showLabel: false, labelText: dynamic.available("3 of 10 files") })} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");
    });

    it("reports no value while a dynamic value loads, then the loaded value", () => {
        const dynamicProps = (current: EditableValueBuilder<Big>): ProgressBarContainerProps =>
            props({ type: "dynamic", dynamicCurrentValue: current.build(), showLabel: true, labelType: "percentage" });

        const { rerender } = render(<ProgressBar {...dynamicProps(new EditableValueBuilder<Big>().isLoading())} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");

        rerender(<ProgressBar {...dynamicProps(new EditableValueBuilder<Big>().withValue(new Big(40)))} />);
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    });

    it("reports an available expression value", () => {
        render(
            <ProgressBar {...props({ type: "expression", expressionCurrentValue: dynamic.available(new Big(40)) })} />
        );
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    });

    it("reports no value while an expression value loads", () => {
        render(<ProgressBar {...props({ type: "expression", expressionCurrentValue: dynamic.loading() })} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    });

    it("reports 0 for an empty dynamic value", () => {
        render(
            <ProgressBar
                {...props({
                    type: "dynamic",
                    dynamicCurrentValue: new EditableValueBuilder<Big>().withValue(undefined).build()
                })}
            />
        );
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    });
});
