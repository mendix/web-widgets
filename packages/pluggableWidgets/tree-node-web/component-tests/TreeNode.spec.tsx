import { ListValue, ObjectItem } from "mendix";
import { ReactElement, ReactNode, useState } from "react";
import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { list, listExpression, listWidget, obj } from "@mendix/widget-plugin-test-utils";
import { treeNodeTextDefaults } from "../src/texts/system-texts.defaults";
import { TreeNode } from "../src/TreeNode";
import type { TreeNodeContainerProps } from "../typings/TreeNodeProps";

const CONTENT_HEIGHT = 120;

// obj("Fruits") has the id "obj_Fruits"; its header shows "Fruits".
function caption(item: ObjectItem): string {
    return item.id.slice(4);
}

function treeProps(
    names: string[],
    children: (item: ObjectItem) => ReactNode,
    overrides: Partial<TreeNodeContainerProps> = {}
): TreeNodeContainerProps {
    return {
        name: "treeNode",
        class: "",
        advancedMode: false,
        datasource: list(names.map(name => obj(name))),
        headerType: "text",
        openNodeOn: "headerClick",
        headerCaption: listExpression(caption),
        hasChildren: listExpression(() => true),
        children: listWidget(children),
        startExpanded: false,
        animate: true,
        showIcon: "right",
        animateIcon: true,
        texts: mockTexts(treeNodeTextDefaults),
        ...overrides
    };
}

function leaves(names: string[]): TreeNodeContainerProps {
    return treeProps(names, () => undefined, { hasChildren: listExpression(() => false) });
}

async function renderTree(props: TreeNodeContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 400 }}>
            <TreeNode {...props} />
        </div>
    );
    await expect.element(screen.getByRole("tree")).toBeVisible();
    return screen;
}

function branch(screen: RenderResult, name: string): HTMLElement {
    return screen.getByText(name, { exact: true }).element().closest<HTMLElement>("li.widget-tree-node-branch")!;
}

function header(screen: RenderResult, name: string): ReturnType<typeof page.elementLocator> {
    return page.elementLocator(branch(screen, name).querySelector(".widget-tree-node-branch-header")!);
}

function body(screen: RenderResult, name: string): HTMLElement | null {
    return branch(screen, name).querySelector<HTMLElement>(":scope > .widget-tree-node-body");
}

// Resolves with the body's height when its next height transition ends, before the widget reacts to the end.
function nextHeightTransitionEnd(screen: RenderResult): Promise<number> {
    return new Promise(resolve => {
        const listener = (event: TransitionEvent): void => {
            const target = event.target as HTMLElement;
            if (event.propertyName === "height" && target.classList.contains("widget-tree-node-body")) {
                screen.container.removeEventListener("transitionend", listener, true);
                resolve(target.getBoundingClientRect().height);
            }
        };
        screen.container.addEventListener("transitionend", listener, true);
    });
}

function node(screen: RenderResult, name: string): ReturnType<typeof page.elementLocator> {
    return page.elementLocator(branch(screen, name));
}

describe("TreeNode expand animation", () => {
    const tree = (): TreeNodeContainerProps =>
        treeProps(["Fruits", "Vegetables"], () => <div style={{ height: CONTENT_HEIGHT }}>Content</div>);

    test("expanding a node animates its body to the content's height", async () => {
        const screen = await renderTree(tree());
        const expanded = nextHeightTransitionEnd(screen);

        await header(screen, "Fruits").click();

        expect(await expanded).toBeCloseTo(CONTENT_HEIGHT, 0);
        await expect.element(screen.getByText("Content")).toBeVisible();
        expect(body(screen, "Fruits")!.getBoundingClientRect().height).toBeCloseTo(CONTENT_HEIGHT, 0);
    });

    test("collapsing a node animates its body to 0 and hides it", async () => {
        const screen = await renderTree(tree());
        const expanded = nextHeightTransitionEnd(screen);
        await header(screen, "Fruits").click();
        await expanded;
        const collapsed = nextHeightTransitionEnd(screen);

        await header(screen, "Fruits").click();

        expect(await collapsed).toBe(0);
        await expect.element(screen.getByText("Content")).not.toBeVisible();
        expect(header(screen, "Vegetables").element().getBoundingClientRect().top).toBeCloseTo(
            branch(screen, "Fruits").getBoundingClientRect().bottom,
            0
        );
    });

    test("an expanded body grows with its content", async () => {
        function Growing(): ReactElement {
            const [height, setHeight] = useState(CONTENT_HEIGHT);
            return (
                <button style={{ display: "block", height }} onClick={() => setHeight(CONTENT_HEIGHT * 2)}>
                    Grow
                </button>
            );
        }
        const screen = await renderTree(treeProps(["Fruits"], () => <Growing />));
        const expanded = nextHeightTransitionEnd(screen);
        await header(screen, "Fruits").click();
        await expanded;

        await screen.getByRole("button", { name: "Grow" }).click();

        await expect
            .poll(() => body(screen, "Fruits")!.getBoundingClientRect().height)
            .toBeCloseTo(CONTENT_HEIGHT * 2, 0);
    });
});

describe("TreeNode lazy children", () => {
    test("keeps the body closed while the children load, then animates to their height", async () => {
        let resolveChildren: (value: ListValue) => void = () => undefined;
        function LazyChildren(): ReactElement {
            const [datasource, setDatasource] = useState<ListValue>(list.loading());
            resolveChildren = setDatasource;
            return <TreeNode {...leaves([])} datasource={datasource} />;
        }
        const screen = await renderTree(treeProps(["Fruits"], () => <LazyChildren />));

        await header(screen, "Fruits").click();
        await expect.poll(() => body(screen, "Fruits")?.getBoundingClientRect().height).toBe(0);
        await expect.element(node(screen, "Fruits")).toHaveAttribute("aria-expanded", "false");
        const expanded = nextHeightTransitionEnd(screen);

        resolveChildren(list([obj("Apple"), obj("Pear")]));

        // Each child header is styled like the parent's.
        const childrenHeight = header(screen, "Fruits").element().getBoundingClientRect().height * 2;
        expect(await expanded).toBeCloseTo(childrenHeight, 0);
        await expect.element(screen.getByText("Pear")).toBeVisible();
        await expect.element(node(screen, "Fruits")).toHaveAttribute("aria-expanded", "true");
    });
});

describe("TreeNode keyboard navigation", () => {
    const fruitsAndVegetables = (): TreeNodeContainerProps =>
        treeProps(["Fruits", "Vegetables"], item => (
            <TreeNode {...leaves(caption(item) === "Fruits" ? ["Apple", "Pear"] : ["Carrot"])} />
        ));

    test("arrow keys move focus through the visible nodes, Home and End to the first and last", async () => {
        const screen = await renderTree(fruitsAndVegetables());
        await userEvent.tab();
        await expect.element(node(screen, "Fruits")).toHaveFocus();

        await userEvent.keyboard("{ArrowRight}");
        await expect.element(screen.getByText("Pear")).toBeVisible();
        await expect.element(node(screen, "Fruits")).toHaveFocus();

        await userEvent.keyboard("{ArrowDown}");
        await expect.element(node(screen, "Apple")).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect.element(node(screen, "Pear")).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect.element(node(screen, "Vegetables")).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect.element(node(screen, "Fruits")).toHaveFocus();
        await userEvent.keyboard("{End}");
        await expect.element(node(screen, "Vegetables")).toHaveFocus();
        await userEvent.keyboard("{ArrowUp}");
        await expect.element(node(screen, "Pear")).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect.element(node(screen, "Fruits")).toHaveFocus();
    });

    test("arrow down skips the children of a collapsed node", async () => {
        const screen = await renderTree(fruitsAndVegetables());
        await userEvent.tab();
        const expanded = nextHeightTransitionEnd(screen);
        await userEvent.keyboard("{ArrowRight}");
        await expanded;
        const collapsed = nextHeightTransitionEnd(screen);

        await userEvent.keyboard("{ArrowLeft}");
        await collapsed;
        await expect.element(node(screen, "Fruits")).toHaveFocus();

        await userEvent.keyboard("{ArrowDown}");
        await expect.element(node(screen, "Vegetables")).toHaveFocus();
    });
});
