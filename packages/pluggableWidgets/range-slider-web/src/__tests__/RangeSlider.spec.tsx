import { render, screen } from "@testing-library/react";
import { Big } from "big.js";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { RangeSliderContainerProps } from "../../typings/RangeSliderProps";
import { RangeSlider } from "../RangeSlider";

function rangeProps(
    lowerValidation?: string,
    upperValidation?: string,
    showTooltip = false
): RangeSliderContainerProps {
    return {
        name: "rangeSlider1",
        id: "rangeSlider1",
        lowerBoundAttribute: new EditableValueBuilder<Big>()
            .withValue(new Big(20))
            .withValidation(lowerValidation)
            .build(),
        upperBoundAttribute: new EditableValueBuilder<Big>()
            .withValue(new Big(80))
            .withValidation(upperValidation)
            .build(),
        advanced: false,
        minValueType: "static",
        staticMinimumValue: new Big(0),
        maxValueType: "static",
        staticMaximumValue: new Big(100),
        stepSizeType: "static",
        stepValue: new Big(1),
        showTooltip,
        tooltipTypeLower: "value",
        tooltipTypeUpper: "value",
        tooltipAlwaysVisible: false,
        noOfMarkers: 0,
        decimalPlaces: 0,
        orientation: "horizontal",
        heightUnit: "pixels",
        height: 100
    };
}

const messageId = "rangeSlider1-validation-message";

describe("RangeSlider validation", () => {
    it.each([
        ["lower", "Too low", undefined],
        ["upper", undefined, "Too high"]
    ])("connects both handles to the message of the %s bound", async (_, lower, upper) => {
        render(<RangeSlider {...rangeProps(lower, upper)} />);

        const handles = await screen.findAllByRole("slider");
        expect(handles).toHaveLength(2);
        for (const handle of handles) {
            expect(handle.getAttribute("aria-describedby")).toBe(messageId);
            expect(handle.getAttribute("aria-invalid")).toBe("true");
        }
        const alerts = screen.getAllByRole("alert");
        expect(alerts).toHaveLength(1);
        expect(alerts[0].id).toBe(messageId);
        expect(alerts[0].textContent).toBe(lower ?? upper);
    });

    it("shows both messages in one alert", async () => {
        render(<RangeSlider {...rangeProps("Too low", "Too high")} />);

        await screen.findAllByRole("slider");
        const alert = screen.getByRole("alert");
        expect(alert.id).toBe(messageId);
        expect(screen.getByText("Too low").closest("[role=alert]")).toBe(alert);
        expect(screen.getByText("Too high").closest("[role=alert]")).toBe(alert);
    });

    it("shows a message both bounds share once", async () => {
        render(<RangeSlider {...rangeProps("Required", "Required")} />);

        await screen.findAllByRole("slider");
        expect(screen.getByRole("alert").textContent).toBe("Required");
    });

    it("keeps the connection when the handles have tooltips", async () => {
        render(<RangeSlider {...rangeProps("Too low", undefined, true)} />);

        for (const handle of await screen.findAllByRole("slider")) {
            expect(handle.getAttribute("aria-describedby")?.split(" ")).toContain(messageId);
        }
    });

    it("leaves the handles unmarked without a message", async () => {
        render(<RangeSlider {...rangeProps()} />);

        for (const handle of await screen.findAllByRole("slider")) {
            expect(handle.hasAttribute("aria-describedby")).toBe(false);
            expect(handle.hasAttribute("aria-invalid")).toBe(false);
        }
        expect(screen.queryByRole("alert")).toBeNull();
    });
});
