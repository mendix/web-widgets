import classNames from "classnames";
import { ObjectItem, ValueStatus } from "mendix";
import { ReactElement, useCallback, useMemo, useRef, useState, KeyboardEvent, Fragment } from "react";
import "./ui/TreeNodeV2.scss";
import { renderTreeNodeHeaderIcon, TreeNodeHeaderIcon } from "../common/HeaderIcon";
import { TreeNodeState } from "../common/TreeNodeState";
import { isNodeExpandable, onKeyDownHandler } from "./hooks/helpers";
import { useActionReload } from "./hooks/useActionReload";
import { useIncrementalTreeData, TreeNodeV2DataItem } from "./hooks/useIncrementalTreeData";
import { useInfiniteTreeNodes } from "./hooks/useInfiniteTreeNode";
import { TreeNodeContainerProps } from "../../../typings/TreeNodeProps";

interface NodeRenderContext {
    renderHeaderIcon: TreeNodeHeaderIcon;
    iconPlacement: TreeNodeContainerProps["showIcon"];
    openNodeOn: TreeNodeContainerProps["openNodeOn"];
    onNodeClick: (node: TreeNodeV2DataItem, isExpandable: boolean) => void;
    isDatasourceLoading: boolean;
    canExpand: TreeNodeContainerProps["canExpand"];
    isActionPending: (item: ObjectItem) => boolean;
    isOpenedByUser: (node: TreeNodeV2DataItem) => boolean;
    children: TreeNodeContainerProps["children"];
}

function renderRecursiveNode(node: TreeNodeV2DataItem, context: NodeRenderContext): ReactElement {
    const { renderHeaderIcon, iconPlacement, openNodeOn, onNodeClick, isDatasourceLoading, children } = context;
    const hasChildren = node.children.length > 0;
    const isExpanded = node.treeNodeState === TreeNodeState.EXPANDED;
    const isExecuting = context.isActionPending(node.item);
    const isExpandable = isNodeExpandable({
        hasChildren,
        canExpand: context.canExpand?.get(node.item).value === true,
        isExpanded,
        isOpenedByUser: context.isOpenedByUser(node),
        isExecuting,
        isDatasourceLoading
    });
    // Render-time only, never stored on the node (WC-3564): the node's own action is running, or
    // its children are unknown while the datasource is actually fetching.
    const showSpinner = isExecuting || (!hasChildren && isDatasourceLoading);
    const isIconClickable = openNodeOn === "iconClick";
    const isHeaderClickable = openNodeOn === "headerClick";
    const toggle = (): void => onNodeClick(node, isExpandable);
    const onIconClick = isIconClickable ? toggle : undefined;
    const onHeaderClick = isHeaderClickable ? toggle : undefined;

    const onKeyDown = (event: KeyboardEvent<HTMLLIElement>): void => {
        onKeyDownHandler(event, isExpandable, isExpanded, toggle, undefined);
    };

    return (
        <li
            key={node.id}
            className="widget-tree-node-branch"
            role="treeitem"
            tabIndex={0}
            aria-expanded={isExpandable ? isExpanded : undefined}
            onKeyDown={onKeyDown}
        >
            <span
                className={classNames("widget-tree-node-branch-header", {
                    "widget-tree-node-branch-header-reversed": iconPlacement === "left",
                    "widget-tree-node-branch-header-clickable": isExpandable && isHeaderClickable
                })}
                id={`${node.id}TreeNodeBranchHeader`}
                onClick={onHeaderClick}
            >
                <span className="widget-tree-node-branch-header-value">{node.title}</span>
                {(isExpandable || showSpinner) && iconPlacement !== "no" && (
                    <span
                        className={classNames("widget-tree-node-branch-header-icon-container", {
                            "widget-tree-node-branch-header-clickable": isExpandable && isIconClickable
                        })}
                        onClick={onIconClick}
                    >
                        {renderHeaderIcon(showSpinner ? TreeNodeState.LOADING : node.treeNodeState, iconPlacement)}
                    </span>
                )}
            </span>
            {hasChildren ? (
                <div
                    className={classNames("widget-tree-node-body", "widget-tree-node-v2-body", {
                        "widget-tree-node-v2-body-collapsed": !isExpanded
                    })}
                    id={`${node.id}TreeNodeBranchBody`}
                >
                    <div>{children?.get(node.item)}</div>
                    <ul role="group">
                        {node.children.map(child => (
                            <Fragment key={child.id}>{renderRecursiveNode(child, context)}</Fragment>
                        ))}
                    </ul>
                </div>
            ) : null}
        </li>
    );
}

export function TreeNodeV2(props: TreeNodeContainerProps): ReactElement {
    const [, forceRender] = useState(0);

    const expandedIcon = props.expandedIcon?.status === ValueStatus.Available ? props.expandedIcon.value : undefined;
    const collapsedIcon = props.collapsedIcon?.status === ValueStatus.Available ? props.collapsedIcon.value : undefined;
    const showCustomIcon = Boolean(props.expandedIcon) || Boolean(props.collapsedIcon);
    const iconPlacement = props.showIcon;
    const animateIcon = props.animate && props.animateIcon;

    const renderHeaderIcon = useMemo<TreeNodeHeaderIcon>(
        () => (treeNodeState, placement) =>
            renderTreeNodeHeaderIcon(treeNodeState, placement, {
                animateIcon,
                collapsedIcon,
                expandedIcon,
                showCustomIcon
            }),
        [animateIcon, collapsedIcon, expandedIcon, showCustomIcon]
    );

    const treeConfig = useMemo(
        () => ({
            headerCaption: props.headerCaption,
            headerContent: props.headerContent,
            headerType: props.headerType,
            parentAssociation: props.parentAssociation,
            startExpanded: props.startExpanded
        }),
        [props.headerCaption, props.headerContent, props.headerType, props.parentAssociation, props.startExpanded]
    );

    const treeData = useIncrementalTreeData(props.datasource.items, treeConfig, props.expandedAttribute);
    // The preload filter is derived from the tree, so it has to be given the tree, and the click
    // handler has to ask for a re-derivation after it mutates a node's state.
    const { syncPreloadFilter } = useInfiniteTreeNodes(props, treeData);
    const isDatasourceLoading = props.datasource.status === ValueStatus.Loading;
    const { trackExecution, isActionPending } = useActionReload(props.datasource, props.onChange);
    const { onChange } = props;
    // Ids of the nodes the user last expanded (rather than collapsed) themselves. Only such a node can be
    // settled as empty: a node opened by its attribute or "Start expanded" ran no action, so its children
    // were never asked for, and it keeps its icon. A set of ids, not a field on the node (WC-3564).
    const openedByUserIdsRef = useRef<Set<string>>(new Set());
    const isOpenedByUser = useCallback((node: TreeNodeV2DataItem) => openedByUserIdsRef.current.has(node.id), []);
    const onNodeClick = useCallback(
        (node: TreeNodeV2DataItem, isExpandable: boolean) => {
            const expand = node.treeNodeState !== TreeNodeState.EXPANDED;

            if (expand) {
                node.treeNodeState = TreeNodeState.EXPANDED;
                syncPreloadFilter();
            } else {
                // Collapsing leaves the subtree rendered (hidden by CSS), so what the tree needs
                // from the datasource is unchanged — no re-derivation.
                node.treeNodeState = TreeNodeState.COLLAPSED_WITH_CSS;
            }

            // A header click on a leaf still flips its stored state, as before these properties
            // existed, but it is not an expand or collapse the app should hear about.
            if (!isExpandable) {
                forceRender(version => version + 1);
                return;
            }

            if (expand) {
                openedByUserIdsRef.current.add(node.id);
            } else {
                openedByUserIdsRef.current.delete(node.id);
            }

            // The expanded attribute is not written here: the client API makes every attribute linked to
            // a data source read-only. The app keeps it in step from "On change"; see CONTEXT.md.
            const action = onChange?.get(node.item);
            if (action?.canExecute) {
                action.execute({ expanded: expand });
                trackExecution(node.item);
            }

            forceRender(version => version + 1);
        },
        [syncPreloadFilter, onChange, trackExecution]
    );

    if (treeData.length === 0) {
        return (
            <div className={classNames("widget-tree-node", "widget-tree-node-v2", props.class)} style={props.style}>
                <div className="widget-tree-node-no-data">{props.noDataMessage?.value ?? "No data available"}</div>
            </div>
        );
    }

    return (
        <ul
            className={classNames("widget-tree-node", "widget-tree-node-v2", props.class)}
            style={props.style}
            data-focusindex={props.tabIndex || 0}
            role="tree"
        >
            {treeData.map(node =>
                renderRecursiveNode(node, {
                    renderHeaderIcon,
                    iconPlacement,
                    openNodeOn: props.openNodeOn,
                    onNodeClick,
                    isDatasourceLoading,
                    canExpand: props.canExpand,
                    isActionPending,
                    isOpenedByUser,
                    children: props.children
                })
            )}
        </ul>
    );
}
