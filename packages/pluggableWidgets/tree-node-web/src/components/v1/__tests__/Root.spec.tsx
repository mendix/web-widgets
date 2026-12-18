import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { ObjectItem } from "mendix";
import { list, listExpression, obj } from "@mendix/widget-plugin-test-utils";
import { TreeNodeContainerProps } from "../../../../typings/TreeNodeProps";
import { TreeNodeV1 } from "../Root";

jest.mock("../../../assets/loading-circle.svg", () => "loading-logo.svg");

function props(items: ObjectItem[]): TreeNodeContainerProps {
    return {
        name: "treeNode1",
        class: "",
        datasource: list(items),
        advancedMode: false,
        headerType: "text",
        headerCaption: listExpression(item => `Header ${item.id}`),
        hasChildren: listExpression(() => false),
        openNodeOn: "headerClick",
        startExpanded: false,
        showIcon: "left",
        animate: false,
        animateIcon: false
    } as TreeNodeContainerProps;
}

describe("TreeNodeV1", () => {
    it("renders an empty tree without a message when the datasource has no items", () => {
        render(<TreeNodeV1 {...props([])} />);

        expect(screen.getByRole("tree")).toBeEmptyDOMElement();
    });

    it("renders a node per datasource item", () => {
        render(<TreeNodeV1 {...props([obj("1"), obj("2")])} />);

        expect(screen.getAllByRole("treeitem")).toHaveLength(2);
        expect(screen.getByText("Header obj_1")).toBeInTheDocument();
    });
});
