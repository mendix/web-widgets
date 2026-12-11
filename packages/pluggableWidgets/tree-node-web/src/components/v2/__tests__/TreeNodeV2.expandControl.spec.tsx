import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import {
    ActionValue,
    DynamicValue,
    EditableValue,
    GUID,
    ListActionValue,
    ListAttributeValue,
    ListExpressionValue,
    ListReferenceValue,
    ListValue,
    ObjectItem,
    Option,
    ValueStatus
} from "mendix";
import { createElement } from "react";
import { TreeNodeContainerProps } from "../../../../typings/TreeNodeProps";
import { TreeNodeV2 } from "../TreeNode";

jest.mock("mendix/filters/builders", () => ({
    association: jest.fn(() => "assocExpr"),
    equals: jest.fn((a: unknown, b: unknown) => ({ type: "equals", a, b })),
    literal: jest.fn((v: unknown) => ({ type: "literal", v })),
    or: jest.fn((...args: unknown[]) => ({ type: "or", args }))
}));

type ExpandedArgs = { expanded: Option<boolean> };

const makeItem = (id: string): ObjectItem => ({ id: id as GUID });

const makeListValue = (ids: string[], status = ValueStatus.Available): ListValue =>
    ({
        status,
        items: ids.map(makeItem),
        setFilter: jest.fn(),
        reload: jest.fn()
    }) as unknown as ListValue;

/** A new delivery of the same datasource: new items array, same mocks. */
const redeliver = (datasource: ListValue, ids: string[], status = ValueStatus.Available): ListValue =>
    ({ ...datasource, status, items: ids.map(makeItem) }) as ListValue;

const makeParents = (parentById: Record<string, string>): ListReferenceValue =>
    ({
        id: "parentAssoc",
        type: "Reference",
        get: (item: ObjectItem): DynamicValue<ObjectItem> => {
            const parentId = parentById[String(item.id)];
            return {
                status: ValueStatus.Available,
                value: (parentId ? makeItem(parentId) : undefined) as ObjectItem
            };
        }
    }) as unknown as ListReferenceValue;

const makeCaption = (): ListExpressionValue<string> => ({
    get: (item: ObjectItem): DynamicValue<string> => ({ status: ValueStatus.Available, value: `Node ${item.id}` })
});

const makeCanExpand = (ids: string[]): ListExpressionValue<boolean> => ({
    get: (item: ObjectItem): DynamicValue<boolean> => ({
        status: ValueStatus.Available,
        value: ids.includes(String(item.id))
    })
});

interface ActionMock {
    calls: Array<[string, ExpandedArgs]>;
    /** A new prop instance, as the Mendix client hands over when an action's state changes. */
    instance: (options?: { executing?: string[]; canExecute?: boolean }) => ListActionValue<ExpandedArgs>;
}

const makeAction = (): ActionMock => {
    const calls: Array<[string, ExpandedArgs]> = [];
    return {
        calls,
        instance: ({ executing = [], canExecute = true } = {}) => ({
            get: (item: ObjectItem) =>
                ({
                    canExecute,
                    isExecuting: executing.includes(String(item.id)),
                    isAuthorized: true,
                    execute: (args: ExpandedArgs) => calls.push([String(item.id), args])
                }) as unknown as ActionValue<ExpandedArgs>
        })
    };
};

interface AttributeMock {
    writes: Array<[string, boolean | undefined]>;
    instance: (values: Record<string, boolean>, readOnly?: boolean) => ListAttributeValue<boolean>;
}

// Read-only by default, as the client API hands out every attribute linked to a data source.
const makeAttribute = (): AttributeMock => {
    const writes: Array<[string, boolean | undefined]> = [];
    return {
        writes,
        instance: (values, readOnly = true) =>
            ({
                id: "expandedAttr",
                type: "Boolean",
                get: (item: ObjectItem) =>
                    ({
                        status: ValueStatus.Available,
                        value: values[String(item.id)] ?? false,
                        readOnly,
                        setValue: (value: boolean | undefined) => writes.push([String(item.id), value])
                    }) as unknown as EditableValue<boolean>
            }) as unknown as ListAttributeValue<boolean>
    };
};

const makeProps = (overrides: Partial<TreeNodeContainerProps> = {}): TreeNodeContainerProps => ({
    name: "treeNode",
    class: "",
    tabIndex: 0,
    advancedMode: false,
    datasource: makeListValue(["1", "2"]),
    parentAssociation: makeParents({ "2": "1" }),
    headerType: "text",
    headerCaption: makeCaption(),
    hasChildren: undefined as unknown as ListExpressionValue<boolean>,
    showIcon: "right",
    openNodeOn: "headerClick",
    animate: false,
    animateIcon: false,
    startExpanded: false,
    ...overrides
});

const treeItem = (id: string): HTMLElement => {
    const header = document.getElementById(`${id}TreeNodeBranchHeader`);
    if (!header?.parentElement) {
        throw new Error(`No tree item rendered for ${id}`);
    }
    return header.parentElement;
};
const header = (id: string): HTMLElement => document.getElementById(`${id}TreeNodeBranchHeader`)!;
const hasSpinner = (id: string): boolean => header(id).querySelector(".widget-tree-node-loading-spinner") !== null;
const hasIcon = (id: string): boolean =>
    header(id).querySelector(".widget-tree-node-branch-header-icon-container") !== null;

/** Ids of the parents the last setFilter call asks children for. */
const requestedParentIds = (datasource: ListValue): Array<string | undefined> => {
    const calls = (datasource.setFilter as jest.Mock).mock.calls;
    const filter = calls[calls.length - 1][0];
    const conditions = filter.type === "or" ? filter.args : [filter];
    return conditions.map((condition: { b: { v?: ObjectItem } }) =>
        condition.b.v === undefined ? undefined : String(condition.b.v.id)
    );
};

describe("TreeNodeV2 - On change", () => {
    it("runs the action once for the clicked node with expanded = true", () => {
        const action = makeAction();
        render(createElement(TreeNodeV2, makeProps({ onChange: action.instance() })));

        fireEvent.click(header("1"));

        expect(action.calls).toEqual([["1", { expanded: true }]]);
    });

    it("runs the action with expanded = false when the user collapses the node", () => {
        const action = makeAction();
        render(createElement(TreeNodeV2, makeProps({ onChange: action.instance() })));

        fireEvent.click(header("1"));
        fireEvent.click(header("1"));

        expect(action.calls).toEqual([
            ["1", { expanded: true }],
            ["1", { expanded: false }]
        ]);
    });

    it("runs the action on an icon click when the node opens on icon click", () => {
        const action = makeAction();
        render(createElement(TreeNodeV2, makeProps({ onChange: action.instance(), openNodeOn: "iconClick" })));

        fireEvent.click(header("1"));
        expect(action.calls).toEqual([]);

        fireEvent.click(header("1").querySelector(".widget-tree-node-branch-header-icon-container")!);
        expect(action.calls).toEqual([["1", { expanded: true }]]);
    });

    it.each(["Enter", " ", "ArrowRight"])("runs the action with expanded = true on %p", key => {
        const action = makeAction();
        render(createElement(TreeNodeV2, makeProps({ onChange: action.instance() })));

        fireEvent.keyDown(treeItem("1"), { key });

        expect(action.calls).toEqual([["1", { expanded: true }]]);
    });

    it.each(["Enter", " ", "ArrowLeft"])("runs the action with expanded = false on %p", key => {
        const action = makeAction();
        render(createElement(TreeNodeV2, makeProps({ onChange: action.instance(), startExpanded: true })));

        fireEvent.keyDown(treeItem("1"), { key });

        expect(action.calls).toEqual([["1", { expanded: false }]]);
    });

    it("does not run an action that cannot execute, but still toggles the node", () => {
        const action = makeAction();
        render(createElement(TreeNodeV2, makeProps({ onChange: action.instance({ canExecute: false }) })));

        fireEvent.click(header("1"));

        expect(action.calls).toEqual([]);
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
    });

    it("does not run the action when the expanded attribute changes", () => {
        const action = makeAction();
        const attribute = makeAttribute();
        const props = makeProps({ onChange: action.instance(), expandedAttribute: attribute.instance({ "1": false }) });
        const { rerender } = render(createElement(TreeNodeV2, props));

        rerender(createElement(TreeNodeV2, { ...props, expandedAttribute: attribute.instance({ "1": true }) }));

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        expect(action.calls).toEqual([]);
    });

    it("does not run the action for the initial state", () => {
        const action = makeAction();
        const attribute = makeAttribute();
        render(
            createElement(
                TreeNodeV2,
                makeProps({ onChange: action.instance(), expandedAttribute: attribute.instance({ "1": true }) })
            )
        );

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        expect(action.calls).toEqual([]);
    });

    it("does not run the action for a click on a node that cannot expand", () => {
        const action = makeAction();
        render(createElement(TreeNodeV2, makeProps({ onChange: action.instance() })));

        fireEvent.click(header("1"));
        fireEvent.click(header("2"));

        expect(action.calls).toEqual([["1", { expanded: true }]]);
    });
});

describe("TreeNodeV2 - action loading and reload", () => {
    interface Setup {
        action: ActionMock;
        datasource: ListValue;
        update: (overrides: Partial<TreeNodeContainerProps>) => void;
    }

    const setup = (): Setup => {
        const action = makeAction();
        const datasource = makeListValue(["1", "2", "3"]);
        const props = makeProps({
            datasource,
            parentAssociation: makeParents({ "2": "1" }),
            onChange: action.instance()
        });
        const view = render(createElement(TreeNodeV2, props));
        const update = (overrides: Partial<TreeNodeContainerProps>): void =>
            view.rerender(createElement(TreeNodeV2, { ...props, ...overrides }));
        return { action, datasource, update };
    };

    it("shows the spinner on the node whose action is executing, and not on other nodes", () => {
        const { action, update } = setup();

        fireEvent.click(header("1"));
        update({ onChange: action.instance({ executing: ["1"] }) });

        expect(hasSpinner("1")).toBe(true);
        expect(hasSpinner("2")).toBe(false);
        expect(hasSpinner("3")).toBe(false);
    });

    it("reloads the datasource once after the action finishes, not while it executes", () => {
        const { action, datasource, update } = setup();

        fireEvent.click(header("1"));
        update({ onChange: action.instance({ executing: ["1"] }) });
        expect(datasource.reload).not.toHaveBeenCalled();

        update({ onChange: action.instance() });
        expect(datasource.reload).toHaveBeenCalledTimes(1);

        update({ onChange: action.instance() });
        expect(datasource.reload).toHaveBeenCalledTimes(1);
    });

    it("reloads once when an action finishes before it was ever seen executing", () => {
        const { action, datasource, update } = setup();

        fireEvent.click(header("1"));
        expect(datasource.reload).not.toHaveBeenCalled();

        update({ onChange: action.instance() });
        expect(datasource.reload).toHaveBeenCalledTimes(1);
    });

    it("reloads once when two actions finish in the same render", () => {
        const action = makeAction();
        const datasource = makeListValue(["1", "2", "3", "4"]);
        const props = makeProps({
            datasource,
            parentAssociation: makeParents({ "2": "1", "4": "3" }),
            onChange: action.instance()
        });
        const { rerender } = render(createElement(TreeNodeV2, props));

        fireEvent.click(header("1"));
        fireEvent.click(header("3"));
        rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance({ executing: ["1", "3"] }) }));
        rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance() }));

        expect(datasource.reload).toHaveBeenCalledTimes(1);
    });

    it("never reloads when the user started no action", () => {
        const { action, datasource, update } = setup();

        update({ onChange: action.instance({ executing: ["1"] }) });
        update({ onChange: action.instance() });

        expect(datasource.reload).not.toHaveBeenCalled();
    });

    it("keeps the spinner until the reload has delivered", () => {
        const { action, datasource, update } = setup();

        fireEvent.click(header("1"));
        update({ onChange: action.instance({ executing: ["1"] }) });
        update({ onChange: action.instance() });
        expect(hasSpinner("1")).toBe(true);

        update({ onChange: action.instance(), datasource: redeliver(datasource, ["1", "2", "3"]) });
        expect(hasSpinner("1")).toBe(false);
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
    });
});

describe("TreeNodeV2 - Can expand", () => {
    const leafProps = (overrides: Partial<TreeNodeContainerProps> = {}): TreeNodeContainerProps =>
        makeProps({
            datasource: makeListValue(["1"]),
            parentAssociation: makeParents({}),
            canExpand: makeCanExpand(["1"]),
            ...overrides
        });

    it("shows an expand affordance on a node without children when it can expand", () => {
        render(createElement(TreeNodeV2, leafProps()));

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "false");
        expect(hasIcon("1")).toBe(true);
    });

    it("shows no affordance on a node without children when it cannot expand", () => {
        render(createElement(TreeNodeV2, leafProps({ canExpand: makeCanExpand([]) })));

        expect(treeItem("1")).not.toHaveAttribute("aria-expanded");
        expect(hasIcon("1")).toBe(false);
    });

    it("keeps the affordance of a node with children when it cannot expand", () => {
        render(createElement(TreeNodeV2, makeProps({ canExpand: makeCanExpand([]) })));

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "false");
    });

    it.each(["Enter", " ", "ArrowRight"])("expands a declared-expandable node on %p", key => {
        const action = makeAction();
        render(createElement(TreeNodeV2, leafProps({ onChange: action.instance() })));

        fireEvent.keyDown(treeItem("1"), { key });

        expect(action.calls).toEqual([["1", { expanded: true }]]);
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
    });

    it("removes the affordance when the node stays empty after its action and the reload", () => {
        const action = makeAction();
        const props = leafProps({ onChange: action.instance() });
        const { rerender } = render(createElement(TreeNodeV2, props));

        fireEvent.click(header("1"));
        rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance({ executing: ["1"] }) }));
        rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance() }));
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");

        rerender(
            createElement(TreeNodeV2, {
                ...props,
                onChange: action.instance(),
                datasource: redeliver(props.datasource, ["1"])
            })
        );

        expect(treeItem("1")).not.toHaveAttribute("aria-expanded");
        expect(hasIcon("1")).toBe(false);
    });

    it("shows the children the action created after the reload", () => {
        const action = makeAction();
        const props = leafProps({ onChange: action.instance() });
        const { rerender } = render(createElement(TreeNodeV2, props));

        fireEvent.click(header("1"));
        rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance({ executing: ["1"] }) }));
        rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance() }));
        rerender(
            createElement(TreeNodeV2, {
                ...props,
                onChange: action.instance(),
                datasource: redeliver(props.datasource, ["1", "2"]),
                parentAssociation: makeParents({ "2": "1" })
            })
        );

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByText("Node 2")).toBeInTheDocument();
    });

    it("brings the affordance back when an empty node is collapsed through its attribute", () => {
        const attribute = makeAttribute();
        const action = makeAction();
        const props = leafProps({ onChange: action.instance(), expandedAttribute: attribute.instance({}) });
        const { rerender } = render(createElement(TreeNodeV2, props));

        fireEvent.click(header("1"));
        rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance() }));
        // The app's "On change" stores the new state, and the reload delivers it.
        rerender(
            createElement(TreeNodeV2, {
                ...props,
                onChange: action.instance(),
                datasource: redeliver(props.datasource, ["1"]),
                expandedAttribute: attribute.instance({ "1": true })
            })
        );
        expect(treeItem("1")).not.toHaveAttribute("aria-expanded");

        rerender(
            createElement(TreeNodeV2, {
                ...props,
                onChange: action.instance(),
                datasource: redeliver(props.datasource, ["1"]),
                expandedAttribute: attribute.instance({ "1": false })
            })
        );

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "false");
    });

    describe("node opened by its attribute without children (WC-3636 QA issue 2)", () => {
        const openedProps = (overrides: Partial<TreeNodeContainerProps> = {}): TreeNodeContainerProps =>
            leafProps({ expandedAttribute: makeAttribute().instance({ "1": true }), ...overrides });

        it("shows it open, with its icon, once the data source has settled", () => {
            render(createElement(TreeNodeV2, openedProps()));

            expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
            expect(hasIcon("1")).toBe(true);
        });

        it("keeps the icon when its attribute opens it later", () => {
            const attribute = makeAttribute();
            const props = leafProps({ expandedAttribute: attribute.instance({ "1": false }) });
            const { rerender } = render(createElement(TreeNodeV2, props));

            rerender(createElement(TreeNodeV2, { ...props, expandedAttribute: attribute.instance({ "1": true }) }));

            expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
            expect(hasIcon("1")).toBe(true);
        });

        it("closes on the first click, reporting expanded = false, and opens on the second, reporting true", () => {
            const action = makeAction();
            const props = openedProps({ onChange: action.instance() });
            const { rerender } = render(createElement(TreeNodeV2, props));

            fireEvent.click(header("1"));
            expect(treeItem("1")).toHaveAttribute("aria-expanded", "false");
            rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance() }));
            rerender(
                createElement(TreeNodeV2, {
                    ...props,
                    onChange: action.instance(),
                    datasource: redeliver(props.datasource, ["1"])
                })
            );

            fireEvent.click(header("1"));

            expect(action.calls).toEqual([
                ["1", { expanded: false }],
                ["1", { expanded: true }]
            ]);
            expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        });

        it("can be closed with an icon click when nodes open on icon click", () => {
            const action = makeAction();
            render(
                createElement(
                    TreeNodeV2,
                    openedProps({ onChange: action.instance(), headerType: "custom", openNodeOn: "iconClick" })
                )
            );

            fireEvent.click(header("1").querySelector(".widget-tree-node-branch-header-icon-container")!);

            expect(action.calls).toEqual([["1", { expanded: false }]]);
        });

        it.each(["Enter", " ", "ArrowLeft"])("can be closed with %p", key => {
            const action = makeAction();
            render(createElement(TreeNodeV2, openedProps({ onChange: action.instance() })));

            fireEvent.keyDown(treeItem("1"), { key });

            expect(action.calls).toEqual([["1", { expanded: false }]]);
        });

        it("loses its icon after the user reopens it and it stays empty", () => {
            const action = makeAction();
            const props = openedProps({ onChange: action.instance() });
            const { rerender } = render(createElement(TreeNodeV2, props));

            fireEvent.click(header("1"));
            fireEvent.click(header("1"));
            rerender(createElement(TreeNodeV2, { ...props, onChange: action.instance() }));
            rerender(
                createElement(TreeNodeV2, {
                    ...props,
                    onChange: action.instance(),
                    datasource: redeliver(props.datasource, ["1"])
                })
            );

            expect(hasIcon("1")).toBe(false);
        });
    });
});

describe("TreeNodeV2 - Expanded attribute", () => {
    const deepProps = (attribute: ListAttributeValue<boolean>): TreeNodeContainerProps =>
        makeProps({
            datasource: makeListValue(["1", "2", "3"]),
            parentAssociation: makeParents({ "2": "1", "3": "2" }),
            expandedAttribute: attribute
        });

    const fourLevelProps = (attribute: ListAttributeValue<boolean>): TreeNodeContainerProps =>
        makeProps({
            datasource: makeListValue(["1", "2", "3", "4"]),
            parentAssociation: makeParents({ "2": "1", "3": "2", "4": "3" }),
            expandedAttribute: attribute
        });

    it("sets the initial state of every node from its attribute", () => {
        const attribute = makeAttribute();
        render(createElement(TreeNodeV2, deepProps(attribute.instance({ "1": true, "2": false }))));

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        expect(treeItem("2")).toHaveAttribute("aria-expanded", "false");
    });

    it("never writes the attribute on a user toggle, even when it reports itself writable", () => {
        const attribute = makeAttribute();
        render(createElement(TreeNodeV2, deepProps(attribute.instance({}, false))));

        fireEvent.click(header("1"));
        fireEvent.click(header("1"));

        expect(attribute.writes).toEqual([]);
    });

    it("follows the app's next change after it stored the user's toggles from On change", () => {
        const attribute = makeAttribute();
        const props = deepProps(attribute.instance({ "1": false }));
        const { rerender } = render(createElement(TreeNodeV2, props));
        const deliver = (values: Record<string, boolean>): void =>
            rerender(
                createElement(TreeNodeV2, {
                    ...props,
                    datasource: redeliver(props.datasource, ["1", "2", "3"]),
                    expandedAttribute: attribute.instance(values)
                })
            );

        fireEvent.click(header("1"));
        deliver({ "1": true });
        fireEvent.click(header("1"));
        deliver({ "1": false });
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "false");

        // "Expand all"
        deliver({ "1": true, "2": true });

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        expect(treeItem("2")).toHaveAttribute("aria-expanded", "true");
    });

    it("expands and collapses a node when its attribute value changes", () => {
        const attribute = makeAttribute();
        const props = deepProps(attribute.instance({ "1": false }));
        const { rerender } = render(createElement(TreeNodeV2, props));

        rerender(createElement(TreeNodeV2, { ...props, expandedAttribute: attribute.instance({ "1": true }) }));
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");

        rerender(createElement(TreeNodeV2, { ...props, expandedAttribute: attribute.instance({ "1": false }) }));
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "false");
        expect(attribute.writes).toEqual([]);
    });

    it("requests the children of a node expanded through its attribute", () => {
        const attribute = makeAttribute();
        const props = fourLevelProps(attribute.instance({}));
        const { rerender } = render(createElement(TreeNodeV2, props));
        expect(requestedParentIds(props.datasource)).not.toContain("3");

        rerender(createElement(TreeNodeV2, { ...props, expandedAttribute: attribute.instance({ "1": true }) }));

        expect(requestedParentIds(props.datasource)).toContain("3");
    });

    it("does not undo a click when a delivery still carries the previous value", () => {
        const attribute = makeAttribute();
        const props = deepProps(attribute.instance({ "1": false }));
        const { rerender } = render(createElement(TreeNodeV2, props));

        fireEvent.click(header("1"));
        rerender(
            createElement(TreeNodeV2, {
                ...props,
                datasource: redeliver(props.datasource, ["1", "2", "3"]),
                expandedAttribute: attribute.instance({ "1": false })
            })
        );

        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
    });

    it("leaves descendants' attributes unchanged when a node is collapsed", () => {
        const attribute = makeAttribute();
        const props = deepProps(attribute.instance({ "1": true, "2": true }));
        render(createElement(TreeNodeV2, props));

        fireEvent.click(header("1"));
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "false");

        fireEvent.click(header("1"));
        expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        expect(treeItem("2")).toHaveAttribute("aria-expanded", "true");
    });

    it("shows a node expanded by its attribute once its collapsed ancestor is expanded, without fetching it earlier", () => {
        const attribute = makeAttribute();
        const props = fourLevelProps(attribute.instance({ "1": false, "2": true }));
        render(createElement(TreeNodeV2, props));
        expect(requestedParentIds(props.datasource)).not.toContain("3");

        fireEvent.click(header("1"));

        expect(requestedParentIds(props.datasource)).toContain("3");
        expect(treeItem("2")).toHaveAttribute("aria-expanded", "true");
    });

    describe("when the app does not store the toggle", () => {
        it("toggles locally and still runs the action", () => {
            const attribute = makeAttribute();
            const action = makeAction();
            render(
                createElement(TreeNodeV2, {
                    ...deepProps(attribute.instance({})),
                    onChange: action.instance()
                })
            );

            fireEvent.click(header("1"));

            expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
            expect(attribute.writes).toEqual([]);
            expect(action.calls).toEqual([["1", { expanded: true }]]);
        });

        it("keeps a local toggle across a rebuild", () => {
            const attribute = makeAttribute();
            const props = deepProps(attribute.instance({}));
            const { rerender } = render(createElement(TreeNodeV2, props));

            fireEvent.click(header("1"));
            rerender(
                createElement(TreeNodeV2, {
                    ...props,
                    parentAssociation: makeParents({ "2": "1", "3": "2" }),
                    datasource: redeliver(props.datasource, ["1", "2", "3"]),
                    expandedAttribute: attribute.instance({})
                })
            );

            expect(treeItem("1")).toHaveAttribute("aria-expanded", "true");
        });
    });
});
