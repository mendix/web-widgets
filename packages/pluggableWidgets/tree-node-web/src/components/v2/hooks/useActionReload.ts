import { ListValue, ObjectItem, ValueStatus } from "mendix";
import { useCallback, useEffect, useReducer, useRef } from "react";
import { getItemId } from "./helpers";
import { TreeNodeContainerProps } from "../../../../typings/TreeNodeProps";

type PendingAction =
    | { phase: "started"; item: ObjectItem; actionAtStart: TreeNodeContainerProps["onChange"] }
    | { phase: "executing"; item: ObjectItem }
    | { phase: "reloading"; itemsAtReload: ObjectItem[] | undefined };

export interface ActionReload {
    trackExecution: (item: ObjectItem) => void;
    isActionPending: (item: ObjectItem) => boolean;
}

/**
 * Reloads the datasource once after a user-started "On change" action finishes, so children the action
 * committed show up for microflow datasources too, and reports a node as pending from the click until
 * that reload has delivered, so its spinner does not drop out in between.
 *
 * `execute()` returns nothing, so the end of an action is only visible through new prop instances:
 * `isExecuting` going from true to false, or, for an action too fast to be seen running, the first new
 * `onChange` instance after the click already reporting it idle. Every phase change arrives as a new
 * `onChange` or `datasource` instance, which is why the effect depends on exactly those two.
 */
export function useActionReload(datasource: ListValue, onChange: TreeNodeContainerProps["onChange"]): ActionReload {
    const pendingByIdRef = useRef<Map<string, PendingAction>>(new Map());
    const [, forceRender] = useReducer((version: number) => version + 1, 0);

    const trackExecution = useCallback(
        (item: ObjectItem) => {
            pendingByIdRef.current.set(getItemId(item), { phase: "started", item, actionAtStart: onChange });
        },
        [onChange]
    );

    const isActionPending = useCallback((item: ObjectItem) => pendingByIdRef.current.has(getItemId(item)), []);

    useEffect(() => {
        const pending = pendingByIdRef.current;
        if (!onChange || pending.size === 0) {
            return;
        }

        const deliveredById = datasource.items && new Map(datasource.items.map(item => [getItemId(item), item]));
        let shouldReload = false;
        let settled = false;

        for (const [id, entry] of pending) {
            if (entry.phase === "reloading") {
                if (datasource.items !== entry.itemsAtReload && datasource.status !== ValueStatus.Loading) {
                    pending.delete(id);
                    settled = true;
                }
                continue;
            }

            const item = deliveredById ? deliveredById.get(id) : entry.item;
            if (!item) {
                pending.delete(id);
                settled = true;
                continue;
            }

            const isExecuting = onChange.get(item).isExecuting;
            const finished =
                entry.phase === "executing" ? !isExecuting : !isExecuting && onChange !== entry.actionAtStart;

            if (finished) {
                pending.set(id, { phase: "reloading", itemsAtReload: datasource.items });
                shouldReload = true;
            } else if (isExecuting) {
                pending.set(id, { phase: "executing", item });
            }
        }

        if (shouldReload) {
            datasource.reload();
        }
        if (settled) {
            forceRender();
        }
    }, [onChange, datasource]);

    return { trackExecution, isActionPending };
}
