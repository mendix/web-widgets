import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import { RichTextContainerProps, StatusBarContentEnum } from "../../typings/RichTextProps";
import RichText from "../RichText";

function attribute(validation?: string): RichTextContainerProps["stringAttribute"] {
    return new EditableValueBuilder<string>().withValue("<p>Rich text</p>").withValidation(validation).build();
}

function richTextProps(validation?: string): RichTextContainerProps {
    return { ...defaultProps(), stringAttribute: attribute(validation) };
}

function defaultProps(): RichTextContainerProps {
    return {
        name: "RichText",
        id: "RichText1",
        stringAttribute: attribute(),
        preset: "basic",
        toolbarLocation: "bottom",
        widthUnit: "percentage",
        width: 100,
        heightUnit: "percentageOfWidth",
        height: 75,
        toolbarConfig: "basic",
        history: true,
        fontStyle: true,
        fontScript: true,
        fontColor: true,
        code: true,
        indent: true,
        embed: true,
        align: true,
        list: true,
        remove: true,
        header: true,
        view: true,
        tableBetter: false,
        helpButton: true,
        advancedConfig: [],
        readOnlyStyle: "text",
        tabIndex: 0,
        onChangeType: "onLeave",
        enableStatusBar: false,
        dialogStyle: "inline",
        statusBarContent: "wordCount" as StatusBarContentEnum,
        spellCheck: false,
        minHeightUnit: "none",
        maxHeightUnit: "none",
        maxHeight: 0,
        minHeight: 75,
        OverflowY: "auto",
        customFonts: [],
        enableDefaultUpload: true,
        linkValidation: true,
        styleDataFormat: "inline"
    };
}

const getEditable = (container: HTMLElement): HTMLElement => {
    const editable = container.querySelector<HTMLElement>(".ProseMirror");
    expect(editable).not.toBeNull();
    return editable!;
};

describe("Rich Text validation", () => {
    it("connects the editable area to the validation message", () => {
        const { container } = render(<RichText {...richTextProps("Text is required")} />);

        const editable = getEditable(container);
        expect(editable).toHaveAttribute("aria-invalid", "true");
        expect(editable).toHaveAttribute("aria-describedby", "RichText1-validation-message");
        const alert = screen.getByRole("alert");
        expect(alert).toHaveAttribute("id", "RichText1-validation-message");
        expect(alert).toHaveTextContent("Text is required");
    });

    it("leaves the editable area unmarked without a message", () => {
        const { container } = render(<RichText {...richTextProps()} />);

        const editable = getEditable(container);
        expect(editable).not.toHaveAttribute("aria-invalid");
        expect(editable).not.toHaveAttribute("aria-describedby");
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("follows the message as it appears and clears", () => {
        const { container, rerender } = render(<RichText {...richTextProps()} />);
        rerender(<RichText {...richTextProps("Text is required")} />);
        expect(getEditable(container)).toHaveAttribute("aria-describedby", "RichText1-validation-message");
        expect(getEditable(container)).toHaveAttribute("aria-invalid", "true");

        rerender(<RichText {...richTextProps()} />);
        expect(getEditable(container)).not.toHaveAttribute("aria-describedby");
        expect(getEditable(container)).not.toHaveAttribute("aria-invalid");
        expect(getEditable(container)).toHaveAttribute("role", "textbox");
    });
});
