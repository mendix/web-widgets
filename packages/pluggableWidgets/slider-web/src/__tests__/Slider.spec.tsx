import { render, screen } from "@testing-library/react";
import { Big } from "big.js";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { SliderContainerProps } from "../../typings/SliderProps";
import Slider from "../Slider";

function sliderProps(validation?: string, showTooltip = false): SliderContainerProps {
    return {
        name: "slider1",
        id: "slider1",
        valueAttribute: new EditableValueBuilder<Big>().withValue(new Big(30)).withValidation(validation).build(),
        advanced: false,
        minValueType: "static",
        staticMinimumValue: new Big(0),
        maxValueType: "static",
        staticMaximumValue: new Big(100),
        stepSizeType: "static",
        stepValue: new Big(1),
        showTooltip,
        tooltipType: "value",
        tooltipAlwaysVisible: false,
        noOfMarkers: 0,
        decimalPlaces: 0,
        orientation: "horizontal",
        heightUnit: "pixels",
        height: 100
    };
}

describe("Slider validation", () => {
    it.each([false, true])("connects the handle to the message (tooltip: %s)", showTooltip => {
        render(<Slider {...sliderProps("Value is too high", showTooltip)} />);

        const handle = screen.getByRole("slider");
        expect(handle.getAttribute("aria-invalid")).toBe("true");
        const messageId = handle.getAttribute("aria-describedby");
        expect(messageId).toBe("slider1-validation-message");
        expect(screen.getByRole("alert").id).toBe(messageId);
        expect(screen.getByRole("alert").textContent).toBe("Value is too high");
    });

    it("leaves the handle unmarked without a message", () => {
        render(<Slider {...sliderProps()} />);

        const handle = screen.getByRole("slider");
        expect(handle.hasAttribute("aria-invalid")).toBe(false);
        expect(handle.hasAttribute("aria-describedby")).toBe(false);
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("drops the connection once the message is gone", () => {
        const { rerender } = render(<Slider {...sliderProps("Value is too high")} />);
        rerender(<Slider {...sliderProps()} />);

        const handle = screen.getByRole("slider");
        expect(handle.hasAttribute("aria-invalid")).toBe(false);
        expect(handle.hasAttribute("aria-describedby")).toBe(false);
    });
});
