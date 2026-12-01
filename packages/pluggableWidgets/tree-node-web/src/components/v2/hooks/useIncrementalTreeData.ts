import { ObjectItem } from "mendix";
import { ReactNode, useEffect, useRef, useState } from "react";
import { getItemId, getItemTitle, getParentId, isConfigChanged, stateFromExpandedValue } from "./helpers";
import { TreeNodeContainerProps } from "../../../../typings/TreeNodeProps";
import { TreeNodeState } from "../../common/TreeNodeState";

type NodePlacement = string | null;

export interface TreeConfigRef {
    headerCaption: TreeNodeContainerProps["headerCaption"];
    headerContent: TreeNodeContainerProps["headerContent"];
    headerType: TreeNodeContainerProps["headerType"];
    parentAssociation: TreeNodeContainerProps["parentAssociation"];
    startExpanded: TreeNodeContainerProps["startExpanded"];
}

export interface TreeNodeV2DataItem {
    children: TreeNodeV2DataItem[];
    id: string;
    item: ObjectItem;
    parentId?: string;
    treeNodeState: TreeNodeState;
    title: ReactNode;
}

// Kept out of `TreeConfigRef`: the Mendix client hands over a new instance whenever an attribute value
// changes, and that must not count as a configuration change (which rebuilds the node map).
export function useIncrementalTreeData(
    items: ObjectItem[] | undefined,
    config: TreeConfigRef,
    expandedAttribute?: TreeNodeContainerProps["expandedAttribute"]
): TreeNodeV2DataItem[] {
    const [treeData, setTreeData] = useState<TreeNodeV2DataItem[]>([]);

    const rootsRef = useRef<TreeNodeV2DataItem[]>([]);
    const nodesByIdRef = useRef<Map<string, TreeNodeV2DataItem>>(new Map());
    const placementByIdRef = useRef<Map<string, NodePlacement>>(new Map());
    const previousIdsRef = useRef<Set<string>>(new Set());
    const previousConfigRef = useRef<TreeConfigRef | null>(null);
    // Expanded/collapsed state per item id, kept across rebuilds so a data refresh does not
    // collapse the tree. A rebuild is unavoidable for a config-reference change or a removed
    // item, but it does not have to be destructive.
    const statesByIdRef = useRef<Map<string, TreeNodeState>>(new Map());
    // The expanded-attribute value last read from the data, per item id. A value is applied only when
    // it differs from this, so a stale delivery cannot undo a click whose write has not landed yet,
    // and a read-only attribute does not undo local toggles on every rebuild. Never pruned, for the
    // same reason as `statesByIdRef`.
    const observedExpandedByIdRef = useRef<Map<string, boolean | undefined>>(new Map());

    useEffect(() => {
        if (items === undefined) {
            // Datasource is (re)loading. Keep the tree we already built instead of reading
            // undefined as an empty list, which would look like every item was removed.
            return;
        }

        const sourceItems = items;
        const incomingIds = new Set<string>(sourceItems.map(getItemId));
        // The datasource order (e.g. a sort on a sequence attribute) is the source of truth for
        // root and sibling order, and has to be re-applied on every update, not only when an id
        // is first seen.
        const orderById = new Map<string, number>(sourceItems.map((item, index) => [getItemId(item), index]));

        const removedIdsDetected =
            incomingIds.size < previousIdsRef.current.size ||
            [...previousIdsRef.current].some(id => !incomingIds.has(id));

        const configChanged = isConfigChanged(previousConfigRef.current, config);
        previousConfigRef.current = config;

        if (configChanged || removedIdsDetected) {
            for (const node of nodesByIdRef.current.values()) {
                statesByIdRef.current.set(node.id, node.treeNodeState);
            }
            rootsRef.current = [];
            nodesByIdRef.current.clear();
            placementByIdRef.current.clear();
        }

        const removeFromCurrentPlacement = (nodeId: string): void => {
            const placement = placementByIdRef.current.get(nodeId);

            if (placement === undefined) {
                return;
            }

            if (placement === null) {
                rootsRef.current = rootsRef.current.filter(node => node.id !== nodeId);
                return;
            }

            const parent = nodesByIdRef.current.get(placement);
            if (parent) {
                parent.children = parent.children.filter(child => child.id !== nodeId);
            }
        };

        const placeNode = (node: TreeNodeV2DataItem): void => {
            const parentId = node.parentId && node.parentId !== node.id ? node.parentId : undefined;

            if (parentId) {
                const parent = nodesByIdRef.current.get(parentId);

                if (parent) {
                    if (placementByIdRef.current.get(node.id) === parentId) {
                        return;
                    }

                    removeFromCurrentPlacement(node.id);
                    parent.children.push(node);
                    placementByIdRef.current.set(node.id, parentId);
                    return;
                }
            }

            if (placementByIdRef.current.get(node.id) === null) {
                return;
            }

            removeFromCurrentPlacement(node.id);
            rootsRef.current.push(node);
            placementByIdRef.current.set(node.id, null);
        };

        const applyExpandedAttribute = (node: TreeNodeV2DataItem): void => {
            if (!expandedAttribute) {
                return;
            }
            const value = expandedAttribute.get(node.item).value;
            const observed = observedExpandedByIdRef.current;
            const isFirstObservation = !observed.has(node.id);
            if (!isFirstObservation && observed.get(node.id) === value) {
                return;
            }
            observed.set(node.id, value);
            if (typeof value === "boolean") {
                node.treeNodeState = stateFromExpandedValue(value, node.treeNodeState, isFirstObservation);
            }
        };

        for (const item of sourceItems) {
            const nodeId = getItemId(item);
            const nextParentId = getParentId(item, config.parentAssociation);
            const nextTitle = getItemTitle(item, config);

            const existingNode = nodesByIdRef.current.get(nodeId);
            // if already exists, update the item
            if (existingNode) {
                const parentChanged = existingNode.parentId !== nextParentId;
                existingNode.item = item;
                existingNode.parentId = nextParentId;
                existingNode.title = nextTitle;

                if (parentChanged) {
                    placeNode(existingNode);
                }

                applyExpandedAttribute(existingNode);

                continue;
            }

            const newNode: TreeNodeV2DataItem = {
                children: [],
                id: nodeId,
                item,
                parentId: nextParentId,
                // A remembered state wins over the configured default in both directions: a node
                // the user collapsed under "Start expanded" = Yes must come back collapsed.
                treeNodeState:
                    statesByIdRef.current.get(nodeId) ??
                    (config.startExpanded ? TreeNodeState.EXPANDED : TreeNodeState.COLLAPSED_WITH_JS),
                title: nextTitle
            };
            applyExpandedAttribute(newNode);
            nodesByIdRef.current.set(nodeId, newNode);
            placeNode(newNode);

            // Re-place potential children that were temporarily roots while parent wasn't loaded yet.
            for (const candidate of nodesByIdRef.current.values()) {
                if (candidate.parentId === nodeId && candidate.id !== nodeId) {
                    placeNode(candidate);
                }
            }
        }

        // Re-apply the datasource order once all placement is done — placement itself is
        // order-independent by design (a child can arrive before its parent), so this is the only
        // point where the full delivery order is known. A node the current delivery does not
        // mention sorts after every node it does, keeping the unmentioned nodes' relative order.
        const orderOf = (node: TreeNodeV2DataItem): number => orderById.get(node.id) ?? sourceItems.length;
        const compareByDatasourceOrder = (a: TreeNodeV2DataItem, b: TreeNodeV2DataItem): number =>
            orderOf(a) - orderOf(b);

        rootsRef.current.sort(compareByDatasourceOrder);
        for (const node of nodesByIdRef.current.values()) {
            if (node.children.length > 1) {
                node.children.sort(compareByDatasourceOrder);
            }
        }

        previousIdsRef.current = incomingIds;
        setTreeData([...rootsRef.current]);
    }, [items, config, expandedAttribute]);

    return treeData;
}
