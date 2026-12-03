import { ReactElement, useEffect, useReducer } from "react";
import { describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import {
    dynamic,
    EditableValueBuilder,
    list,
    listExpression,
    obj,
    ReferenceSetValueBuilder
} from "@mendix/widget-plugin-test-utils";
import CheckboxRadioSelection from "../src/CheckboxRadioSelection";
import type { CheckboxRadioSelectionContainerProps } from "../typings/CheckboxRadioSelectionProps";

type Props = CheckboxRadioSelectionContainerProps;

const COLORS: Record<string, string> = { red: "Red", green: "Green", blue: "Blue" };

function baseProps(patch: Partial<Props>): Props {
    return {
        name: "selection1",
        id: "selection1",
        source: "context",
        optionsSourceType: "enumeration",
        attributeEnumeration: new EditableValueBuilder<string>().build(),
        attributeBoolean: new EditableValueBuilder<boolean>().build(),
        attributeAssociation: new ReferenceSetValueBuilder().build(),
        optionsSourceAssociationCaptionType: "expression",
        optionsSourceDatabaseCaptionType: "attribute",
        staticAttribute: new EditableValueBuilder<string>().build(),
        optionsSourceStaticDataSource: [],
        optionsSourceCustomContentType: "no",
        controlType: "radio",
        customEditability: "default",
        customEditabilityExpression: dynamic.available(false),
        readOnlyStyle: "bordered",
        ariaRequired: dynamic.available(false),
        ...patch
    };
}

function radios(build: (b: EditableValueBuilder<string>) => EditableValueBuilder<string> = b => b): Props {
    const attribute = build(new EditableValueBuilder<string>().withUniverse("red", "green", "blue")).build();
    vi.mocked(attribute.formatter.format).mockImplementation(value => COLORS[value as string]);
    return baseProps({ attributeEnumeration: attribute });
}

function singleCheckbox(build: (b: EditableValueBuilder<boolean>) => EditableValueBuilder<boolean> = b => b): Props {
    const attribute = build(new EditableValueBuilder<boolean>().withUniverse(true, false).withValue(false)).build();
    vi.mocked(attribute.formatter.format).mockImplementation(value => (value ? "Yes" : "No"));
    return baseProps({ optionsSourceType: "boolean", controlType: "checkbox", attributeBoolean: attribute });
}

function checkboxes(build: (b: ReferenceSetValueBuilder) => ReferenceSetValueBuilder = b => b): Props {
    const items = ["red", "green", "blue"].map(id => obj(id));
    return baseProps({
        optionsSourceType: "association",
        attributeAssociation: build(new ReferenceSetValueBuilder()).build(),
        optionsSourceAssociationDataSource: list(items),
        optionsSourceAssociationCaptionExpression: listExpression(item => COLORS[item.id.slice(4)])
    });
}

function attributeOf(props: Props): { setValue: (value: any) => void } {
    switch (props.optionsSourceType) {
        case "enumeration":
            return props.attributeEnumeration;
        case "boolean":
            return props.attributeBoolean;
        case "association":
            return props.attributeAssociation;
    }
}

// The runtime renders the widget again after setValue; the builder's mock only stores the value.
function LiveSelection(props: Props): ReactElement {
    const [, rerender] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        const setValue = vi.mocked(attributeOf(props).setValue);
        const store = setValue.getMockImplementation()!;
        setValue.mockImplementation(value => {
            store(value);
            rerender();
        });
    }, [props]);
    return <CheckboxRadioSelection {...props} />;
}

// A Mendix page labels the widget with `<label id="{id}-label" for="{id}">`.
async function renderSelection(props: Props): Promise<RenderResult> {
    const screen = await render(
        <div>
            <label id={`${props.id}-label`} htmlFor={props.id}>
                Color
            </label>
            <LiveSelection {...props} />
            <button>After</button>
        </div>
    );
    await expect.element(screen.getByText(/Red|Yes/)).toBeVisible();
    return screen;
}

describe("CheckboxRadioSelection", () => {
    test.each([
        ["radio buttons", () => radios(b => b.withValue("green"))],
        ["read-only radio buttons", () => radios(b => b.withValue("green").isReadOnly())],
        ["radio buttons with a validation message", () => radios(b => b.withValidation("Pick a color"))],
        ["a single checkbox", () => singleCheckbox()],
        ["a single checkbox with a validation message", () => singleCheckbox(b => b.withValidation("Accept to go on"))],
        ["checkboxes", () => checkboxes(b => b.withValue([obj("red")]))],
        ["read-only checkboxes", () => checkboxes(b => b.withValue([obj("red")]).isReadOnly())]
    ])("%s have no accessibility violations", async (_, props) => {
        const screen = await renderSelection(props());

        await expectAccessible(screen.container);
    });

    // The widget looks up the page's label in the document while it renders, before React has added the label of the
    // same render, so the group gets no aria-labelledby. axe doesn't require a group name, so expectAccessible passes.
    test.fails.each([
        ["radiogroup", () => radios(b => b.withValue("green"))],
        ["group", () => checkboxes(b => b.withValue([]))]
    ] as const)("the %s is named by the page's label", async (role, props) => {
        const screen = await renderSelection(props());

        expect(screen.getByRole(role, { name: "Color" }).query()).not.toBeNull();
    });

    test("the arrow keys move the selection within the radio group, with a visible focus ring", async () => {
        const props = radios(b => b.withValue("red"));
        const screen = await renderSelection(props);
        const red = screen.getByRole("radio", { name: "Red" });
        const green = screen.getByRole("radio", { name: "Green" });

        await userEvent.tab();
        await expect.element(red).toHaveFocus();
        expect(red.element().matches(":focus-visible")).toBe(true);
        const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(red.element());
        expect((outlineStyle !== "none" && parseFloat(outlineWidth) > 0) || boxShadow !== "none").toBe(true);

        await userEvent.keyboard("{ArrowDown}");
        await expect.element(green).toHaveFocus();
        await expect.element(green).toBeChecked();
        expect(props.attributeEnumeration.setValue).toHaveBeenLastCalledWith("green");

        await userEvent.tab();
        await expect.element(screen.getByRole("button", { name: "After" })).toHaveFocus();
    });

    test("Space toggles the focused checkbox and Tab moves to the next one", async () => {
        const props = checkboxes(b => b.withValue([]));
        const screen = await renderSelection(props);
        const red = screen.getByRole("checkbox", { name: "Red" });

        await userEvent.tab();
        await expect.element(red).toHaveFocus();
        await userEvent.keyboard(" ");
        await expect.element(red).toBeChecked();
        expect(props.attributeAssociation.setValue).toHaveBeenLastCalledWith([obj("red")]);

        await userEvent.tab();
        await expect.element(screen.getByRole("checkbox", { name: "Green" })).toHaveFocus();
        await userEvent.keyboard(" ");
        await expect.element(screen.getByRole("checkbox", { name: "Green" })).toBeChecked();
        await expect.element(red).toBeChecked();
    });
});
