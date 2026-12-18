import { ListReferenceValue, ListValue, ObjectItem } from "mendix";
import { ReactElement, ReactNode, useMemo, useState } from "react";
import { dynamic, list, listExpression, listReference, listWidget, obj } from "@mendix/widget-plugin-test-utils";
import { Branch, countChildren, FlatRow } from "./treeData";
import { TreeNode } from "../src/TreeNode";
import type { HeaderTypeEnum, OpenNodeOnEnum, ShowIconEnum, TreeNodeContainerProps } from "../typings/TreeNodeProps";

export interface TreeSettings {
    headerType: HeaderTypeEnum;
    openNodeOn: OpenNodeOnEnum;
    startExpanded: boolean;
    animate: boolean;
    showIcon: ShowIconEnum;
    animateIcon: boolean;
    /** Design property classes, as Studio Pro adds them to the widget's Class. */
    className?: string;
}

export const defaultSettings: TreeSettings = {
    headerType: "text",
    openNodeOn: "headerClick",
    startExpanded: false,
    animate: true,
    showIcon: "right",
    animateIcon: true
};

export function CustomHeader({ title, count }: { title: string; count?: number }): ReactElement {
    return (
        <span className="tn-header">
            <strong>{title}</strong>
            {count ? <span className="tn-badge">{count}</span> : null}
        </span>
    );
}

function sharedProps(
    settings: TreeSettings
): Omit<
    TreeNodeContainerProps,
    "datasource" | "headerCaption" | "hasChildren" | "children" | "headerContent" | "parentAssociation" | "class"
> {
    return {
        name: "treeNode1",
        advancedMode: true,
        headerType: settings.headerType,
        openNodeOn: settings.openNodeOn,
        startExpanded: settings.startExpanded,
        animate: settings.animate,
        showIcon: settings.showIcon,
        animateIcon: settings.animateIcon
    };
}

/**
 * Manual nesting: each level is its own Tree node widget, placed in the Children region of the level above, as a
 * developer builds it in Studio Pro. `extra` adds content to the body of a node, above its own child level.
 */
export function NestedTree({
    branches,
    settings,
    extra,
    level = 0
}: {
    branches: Branch[];
    settings: TreeSettings;
    extra?: (branch: Branch) => ReactNode;
    level?: number;
}): ReactElement {
    const props = useMemo((): TreeNodeContainerProps => {
        const byId = new Map(branches.map(branch => [`obj_${branch.id}`, branch]));
        const branchOf = (item: ObjectItem): Branch => byId.get(String(item.id))!;
        return {
            ...sharedProps(settings),
            class: level === 0 ? (settings.className ?? "") : "",
            datasource: list(branches.map(branch => obj(branch.id))),
            headerContent:
                settings.headerType === "custom"
                    ? listWidget(item => (
                          <CustomHeader title={branchOf(item).title} count={countChildren(branchOf(item))} />
                      ))
                    : undefined,
            headerCaption: listExpression(item => branchOf(item).title),
            hasChildren: listExpression(item => countChildren(branchOf(item)) > 0),
            children: listWidget(item => {
                const branch = branchOf(item);
                return countChildren(branch) > 0 ? (
                    <>
                        {extra?.(branch)}
                        <NestedTree branches={branch.children!} settings={settings} extra={extra} level={level + 1} />
                    </>
                ) : undefined;
            })
        };
    }, [branches, settings, extra, level]);

    return <TreeNode {...props} />;
}

interface Expression {
    type: string;
    name?: string;
    args?: Expression[];
    value?: { id?: string };
}

/** Whether a row is one of the children the widget asked for with `parentAssociation = item` conditions. */
function isWantedChild(expression: Expression, parentId: string | undefined): boolean {
    if (expression.type !== "function") {
        return false;
    }
    if (expression.name === "or") {
        return Boolean(expression.args?.some(arg => isWantedChild(arg, parentId)));
    }
    if (expression.name === "=") {
        const wantedId = expression.args?.[1]?.value?.id;
        return wantedId === (parentId === undefined ? undefined : `obj_${parentId}`);
    }
    return false;
}

/**
 * A data source for the "Parent association" mode: it delivers the roots first, and then the children of the
 * parents the widget asks for with `setFilter`, as a Mendix data source with an association filter does.
 */
function useParentDatasource(rows: FlatRow[]): {
    datasource: ListValue;
    parentAssociation: ListReferenceValue;
    rowOf(item: ObjectItem): FlatRow;
} {
    const [filter, setFilter] = useState<Expression>();
    const { items, rowByItemId, itemByRowId } = useMemo(() => {
        const itemByRowId = new Map(rows.map(row => [row.id, obj(row.id)]));
        const rowByItemId = new Map(rows.map(row => [`obj_${row.id}`, row]));
        return { items: itemByRowId, rowByItemId, itemByRowId };
    }, [rows]);
    const delivered = useMemo(
        () =>
            rows
                .filter(row => (filter ? isWantedChild(filter, row.parentId) : row.parentId === undefined))
                .map(row => items.get(row.id)!),
        [rows, filter, items]
    );
    const datasource = useMemo(
        (): ListValue => ({
            ...list(delivered),
            filter: filter as ListValue["filter"],
            setFilter: next => queueMicrotask(() => setFilter(next as unknown as Expression))
        }),
        [delivered, filter]
    );
    const parentAssociation = useMemo(
        () =>
            listReference(builder =>
                builder
                    .withId("Category_Parent")
                    .withGet(item => {
                        const parentId = rowByItemId.get(String(item.id))?.parentId;
                        return dynamic.available(
                            (parentId === undefined ? undefined : itemByRowId.get(parentId)) as unknown as ObjectItem
                        );
                    })
                    .build()
            ),
        [rowByItemId, itemByRowId]
    );
    return { datasource, parentAssociation, rowOf: item => rowByItemId.get(String(item.id))! };
}

/** "Parent association" mode: one widget builds the whole tree, to any depth, from a list of items and their parent. */
export function ParentTree({
    rows,
    settings,
    extra,
    noDataMessage
}: {
    rows: FlatRow[];
    settings: TreeSettings;
    extra?: (row: FlatRow) => ReactNode;
    noDataMessage?: string;
}): ReactElement {
    const { datasource, parentAssociation, rowOf } = useParentDatasource(rows);
    const props: TreeNodeContainerProps = {
        ...sharedProps(settings),
        class: settings.className ?? "",
        datasource,
        parentAssociation,
        headerContent:
            settings.headerType === "custom"
                ? listWidget(item => <CustomHeader title={rowOf(item).title} />)
                : undefined,
        headerCaption: listExpression(item => rowOf(item).title),
        // Studio Pro hides this property when a parent association is set, so the widget never gets it.
        hasChildren: undefined as unknown as TreeNodeContainerProps["hasChildren"],
        children: extra ? listWidget(item => extra(rowOf(item))) : undefined,
        noDataMessage: noDataMessage ? dynamic.available(noDataMessage) : undefined
    };
    // eslint-disable-next-line @eslint-react/jsx-no-children-prop -- the Children region is a prop of the widget
    return <TreeNode {...props} />;
}
