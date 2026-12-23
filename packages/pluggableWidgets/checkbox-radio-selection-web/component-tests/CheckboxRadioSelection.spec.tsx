import { ReactElement, useEffect, useState } from "react";
import { describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import {
    dynamic,
    EditableValueBuilder,
    list,
    listExpression,
    obj,
    ReferenceSetValueBuilder
} from "@mendix/widget-plugin-test-utils";
import CheckboxRadioSelection from "../src/CheckboxRadioSelection";
import { optionSelectorTextDefaults } from "../src/texts/system-texts.defaults";
import type { CheckboxRadioSelectionContainerProps } from "../typings/CheckboxRadioSelectionProps";

type Props = CheckboxRadioSelectionContainerProps;

const COLORS: Record<string, string> = { red: "Red", green: "Green", blue: "Blue" };
const ID = "selection1";

function baseProps(patch: Partial<Props>): Props {
    return {
        name: ID,
        id: ID,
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
        texts: mockTexts(optionSelectorTextDefaults),
        ...patch
    };
}

// `props()` builds the props of the next render from the attribute's builder; `setValue` is the attribute's mock.
interface Selection {
    props: () => Props;
    setValue: (value: any) => void;
}

function radios(build: (b: EditableValueBuilder<string>) => EditableValueBuilder<string> = b => b): Selection {
    const attribute = build(new EditableValueBuilder<string>().withUniverse("red", "green", "blue"));
    vi.mocked(attribute.build().formatter.format).mockImplementation(value => COLORS[value as string]);
    return {
        props: () => baseProps({ attributeEnumeration: attribute.build() }),
        setValue: attribute.build().setValue
    };
}

function singleCheckbox(
    build: (b: EditableValueBuilder<boolean>) => EditableValueBuilder<boolean> = b => b
): Selection {
    const attribute = build(new EditableValueBuilder<boolean>().withUniverse(true, false).withValue(false));
    vi.mocked(attribute.build().formatter.format).mockImplementation(value => (value ? "Yes" : "No"));
    return {
        props: () =>
            baseProps({ optionsSourceType: "boolean", controlType: "checkbox", attributeBoolean: attribute.build() }),
        setValue: attribute.build().setValue
    };
}

function checkboxes(build: (b: ReferenceSetValueBuilder) => ReferenceSetValueBuilder = b => b): Selection {
    const items = ["red", "green", "blue"].map(id => obj(id));
    const attribute = build(new ReferenceSetValueBuilder());
    const datasource = list(items);
    const caption = listExpression(item => COLORS[item.id.slice(4)]);
    return {
        props: () =>
            baseProps({
                optionsSourceType: "association",
                attributeAssociation: attribute.build(),
                optionsSourceAssociationDataSource: datasource,
                optionsSourceAssociationCaptionExpression: caption
            }),
        setValue: attribute.build().setValue
    };
}

// After setValue the runtime renders the widget again with a new attribute object that holds the new value.
function LiveSelection({ selection }: { selection: Selection }): ReactElement {
    const [props, setProps] = useState(selection.props);
    useEffect(() => {
        const setValue = vi.mocked(selection.setValue);
        const store = setValue.getMockImplementation()!;
        setValue.mockImplementation(value => {
            store(value);
            setProps(selection.props());
        });
    }, [selection]);
    return <CheckboxRadioSelection {...props} />;
}

// A Mendix page labels the widget with `<label id="{id}-label" for="{id}">`.
async function renderSelection(selection: Selection): Promise<RenderResult> {
    const screen = await render(
        <div>
            <label id={`${ID}-label`} htmlFor={ID}>
                Color
            </label>
            <LiveSelection selection={selection} />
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
    ])("%s have no accessibility violations", async (_, selection) => {
        const screen = await renderSelection(selection());

        await expectAccessible(screen.container);
    });

    // The widget looks up the page's label in the document while it renders, before React has added the label of the
    // same render, so the group gets no aria-labelledby. axe doesn't require a group name, so expectAccessible passes.
    test.fails.each([
        ["radiogroup", () => radios(b => b.withValue("green"))],
        ["group", () => checkboxes(b => b.withValue([]))]
    ] as const)("the %s is named by the page's label", async (role, selection) => {
        const screen = await renderSelection(selection());

        expect(screen.getByRole(role, { name: "Color" }).query()).not.toBeNull();
    });

    test("the arrow keys move the selection within the radio group, with a visible focus ring", async () => {
        const selection = radios(b => b.withValue("red"));
        const screen = await renderSelection(selection);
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
        expect(selection.setValue).toHaveBeenLastCalledWith("green");

        await userEvent.tab();
        await expect.element(screen.getByRole("button", { name: "After" })).toHaveFocus();
    });

    test("Space toggles the focused checkbox and Tab moves to the next one", async () => {
        const selection = checkboxes(b => b.withValue([]));
        const screen = await renderSelection(selection);
        const red = screen.getByRole("checkbox", { name: "Red" });

        await userEvent.tab();
        await expect.element(red).toHaveFocus();
        await userEvent.keyboard(" ");
        await expect.element(red).toBeChecked();
        expect(selection.setValue).toHaveBeenLastCalledWith([obj("red")]);

        await userEvent.tab();
        await expect.element(screen.getByRole("checkbox", { name: "Green" })).toHaveFocus();
        await userEvent.keyboard(" ");
        await expect.element(screen.getByRole("checkbox", { name: "Green" })).toBeChecked();
        await expect.element(red).toBeChecked();
    });
});
