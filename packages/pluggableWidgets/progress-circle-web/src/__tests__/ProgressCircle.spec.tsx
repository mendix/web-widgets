import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { Big } from "big.js";
import { dynamic, EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { ProgressCircleContainerProps } from "../../typings/ProgressCircleProps";
import { ProgressCircle } from "../ProgressCircle";

jest.mock("../components/Circle/Circle", () =>
    jest.fn().mockImplementation(() => ({ animate: jest.fn(), destroy: jest.fn() }))
);

function props(overrides: Partial<ProgressCircleContainerProps> = {}): ProgressCircleContainerProps {
    return {
        name: "progressCircle1",
        class: "",
        type: "static",
        staticCurrentValue: 50,
        staticMinValue: 0,
        staticMaxValue: 200,
        allowValueAboveMax: false,
        showLabel: false,
        labelType: "text",
        ...overrides
    };
}

describe("Progress circle container accessibility", () => {
    it("is named by the aria label", () => {
        render(<ProgressCircle {...props({ ariaLabel: dynamic.available("Upload progress") })} />);
        expect(screen.getByRole("progressbar", { name: "Upload progress" })).toBeInTheDocument();
    });

    it("follows a changed aria label", () => {
        const { rerender } = render(<ProgressCircle {...props({ ariaLabel: dynamic.available("Upload progress") })} />);
        rerender(<ProgressCircle {...props({ ariaLabel: dynamic.available("Download progress") })} />);
        expect(screen.getByRole("progressbar", { name: "Download progress" })).toBeInTheDocument();
    });

    it("has no name when the aria label is empty", () => {
        render(<ProgressCircle {...props({ ariaLabel: dynamic.available("") })} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-label");
    });

    it("reports a text label as value text", () => {
        render(<ProgressCircle {...props({ showLabel: true, labelText: dynamic.available("3 of 10 files") })} />);
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 10 files");
    });

    it("reports a percentage label as value text", () => {
        render(<ProgressCircle {...props({ showLabel: true, labelType: "percentage" })} />);
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "25%");
    });

    it("reports the real percentage as value text when values above the maximum are allowed", () => {
        render(
            <ProgressCircle
                {...props({
                    staticCurrentValue: 150,
                    staticMaxValue: 100,
                    allowValueAboveMax: true,
                    showLabel: true,
                    labelType: "percentage"
                })}
            />
        );
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "150%");
    });

    it("has no value text for a custom label", () => {
        render(
            <ProgressCircle {...props({ showLabel: true, labelType: "custom", customLabel: <span>custom</span> })} />
        );
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");
    });

    it("has no value text when the label is hidden", () => {
        render(<ProgressCircle {...props({ showLabel: false, labelText: dynamic.available("3 of 10 files") })} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");
    });

    it("reports no value while a dynamic value loads, then the loaded value", () => {
        const dynamicProps = (current: EditableValueBuilder<Big>): ProgressCircleContainerProps =>
            props({ type: "dynamic", dynamicCurrentValue: current.build(), showLabel: true, labelType: "percentage" });

        const { rerender } = render(<ProgressCircle {...dynamicProps(new EditableValueBuilder<Big>().isLoading())} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext");

        rerender(<ProgressCircle {...dynamicProps(new EditableValueBuilder<Big>().withValue(new Big(40)))} />);
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    });

    it("reports an available expression value", () => {
        render(
            <ProgressCircle
                {...props({ type: "expression", expressionCurrentValue: dynamic.available(new Big(40)) })}
            />
        );
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    });

    it("reports no value while an expression value loads", () => {
        render(<ProgressCircle {...props({ type: "expression", expressionCurrentValue: dynamic.loading() })} />);
        expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    });

    it("reports 0 for an empty dynamic value", () => {
        render(
            <ProgressCircle
                {...props({
                    type: "dynamic",
                    dynamicCurrentValue: new EditableValueBuilder<Big>().withValue(undefined).build()
                })}
            />
        );
        expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    });
});
