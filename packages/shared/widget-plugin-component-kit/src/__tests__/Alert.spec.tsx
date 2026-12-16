import { render, screen } from "@testing-library/react";
import { getValidationErrorId, ValidationAlert } from "../Alert";

describe("getValidationErrorId", () => {
    it("appends the validation message suffix to the input id", () => {
        expect(getValidationErrorId("myInput")).toBe("myInput-validation-message");
    });

    it("gives different inputs different ids", () => {
        expect(getValidationErrorId("a")).not.toBe(getValidationErrorId("b"));
    });
});

describe("ValidationAlert", () => {
    it("renders the message as an alert with the given id", () => {
        render(<ValidationAlert id="field-validation-message">Field is required</ValidationAlert>);

        const alert = screen.getByRole("alert");
        expect(alert.id).toBe("field-validation-message");
        expect(alert.textContent).toBe("Field is required");
        expect(alert.classList.contains("mx-validation-message")).toBe(true);
    });

    it("renders nothing without a message", () => {
        render(<ValidationAlert id="field-validation-message" />);

        expect(screen.queryByRole("alert")).toBeNull();
    });
});
