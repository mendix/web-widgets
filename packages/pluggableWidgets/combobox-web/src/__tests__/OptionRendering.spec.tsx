import "@testing-library/jest-dom";
jest.mock("../hooks/useFloatingMenu");
import { fireEvent, render, RenderResult } from "@testing-library/react";
import { resetIdCounter } from "downshift";
import { ReactElement } from "react";
import { listWidget, ReferenceSetValueBuilder, setupIntersectionObserverStub } from "@mendix/widget-plugin-test-utils";
import { ComboboxContainerProps } from "../../typings/ComboboxProps";
import Combobox from "../Combobox";
import { associationMultiProps, associationSingleProps, captions, itemA } from "../helpers/__tests__/fixtures";

let renders: Record<string, number> = {};

function CountedContent({ caption }: { caption: string }): ReactElement {
    renders[caption] = (renders[caption] ?? 0) + 1;
    return <b>{caption}</b>;
}

const countedContent = listWidget(i => <CountedContent caption={captions[i.id]} />);

function highlighted(component: RenderResult): string | null {
    return component.container.querySelector(".widget-combobox-item-highlighted")?.textContent ?? null;
}

function rendersOfArrowDown(component: RenderResult): { from: string | null; to: string | null } {
    const from = highlighted(component);
    renders = {};
    fireEvent.keyDown(component.getByRole("combobox"), { key: "ArrowDown" });
    return { from, to: highlighted(component) };
}

describe("Combo box option rendering", () => {
    beforeAll(() => setupIntersectionObserverStub());
    beforeEach(() => {
        resetIdCounter();
        renders = {};
    });

    it.each<[string, ComboboxContainerProps]>([
        [
            "single selection",
            associationSingleProps({
                optionsSourceAssociationCustomContentType: "listItem",
                optionsSourceAssociationCustomContent: countedContent
            })
        ],
        [
            "multi selection",
            associationMultiProps({
                attr: new ReferenceSetValueBuilder().withValue([itemA]).build(),
                optionsSourceAssociationCustomContentType: "listItem",
                optionsSourceAssociationCustomContent: countedContent
            })
        ]
    ])("re-renders only the options whose highlight changes on ArrowDown in %s", (_, props) => {
        const component = render(<Combobox {...props} />);
        fireEvent.click(component.getByRole("combobox"));
        fireEvent.keyDown(component.getByRole("combobox"), { key: "ArrowDown" });

        const { from, to } = rendersOfArrowDown(component);

        expect(from).not.toBeNull();
        expect(to).not.toBeNull();
        expect(to).not.toBe(from);
        expect(renders).toEqual({ [from!]: 1, [to!]: 1 });
    });

    it("re-renders every option when the custom content changes", () => {
        const props = associationSingleProps({
            optionsSourceAssociationCustomContentType: "listItem",
            optionsSourceAssociationCustomContent: countedContent
        });
        const component = render(<Combobox {...props} />);
        fireEvent.click(component.getByRole("combobox"));
        renders = {};

        component.rerender(
            <Combobox
                {...props}
                optionsSourceAssociationCustomContent={listWidget(i => (
                    <CountedContent caption={captions[i.id]} />
                ))}
            />
        );

        expect(renders).toEqual({ Apple: 1, Banana: 1, Cherry: 1, Date: 1 });
    });
});
