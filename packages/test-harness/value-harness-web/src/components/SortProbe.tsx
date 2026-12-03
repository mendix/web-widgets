import { AttributeMetaData } from "mendix";
import { ReactElement, useEffect, useMemo } from "react";
import { disposeBatch } from "@mendix/widget-plugin-mobx-kit/disposeBatch";
import { withLinkedSortStore } from "@mendix/widget-plugin-sorting/react/hocs/withLinkedSortStore";
import { withSortAPI } from "@mendix/widget-plugin-sorting/react/hocs/withSortAPI";
import { BasicSortStore, SortDirection, SortInstruction } from "@mendix/widget-plugin-sorting/types/store";
import { ValueHarnessContainerProps } from "../../typings/ValueHarnessProps";
import { HarnessRoot } from "../model/HarnessRoot";

interface SortProps {
    root: HarnessRoot;
    attributes: Array<{ attribute: AttributeMetaData }>;
}

function SortContainer({ root, sortStore }: SortProps & { sortStore: BasicSortStore }): ReactElement {
    useEffect(() => {
        const [add, dispose] = disposeBatch();
        add(
            root.recorder.track("sort.store", () => ({
                sortOrder: root.sortNames(sortStore.sortOrder),
                options: sortStore.options.map(o => root.nameOf(o.value) ?? o.value)
            }))
        );
        add(
            root.recorder.addActions({
                setSort: (...rules) => sortStore.setSortOrder(...toInstructions(root, rules))
            })
        );
        return dispose;
    }, [root, sortStore]);

    return <span data-sort="dropdown" />;
}

/** Same hocs as dropdown-sort-web: lock the sort API from context, then link a SortOrderStore to its host. */
const LinkedSort = withSortAPI(withLinkedSortStore(SortContainer));

export function SortProbe({ root, props }: { root: HarnessRoot; props: ValueHarnessContainerProps }): ReactElement {
    const { nameAttr, amountAttr, dateAttr, statusAttr } = props;
    const attributes = useMemo(
        () => [nameAttr, amountAttr, dateAttr, statusAttr].map(attribute => ({ attribute })),
        [nameAttr, amountAttr, dateAttr, statusAttr]
    );
    return <LinkedSort root={root} attributes={attributes} />;
}

/** Accepts `setSort(["name", "asc"], ["amount", "desc"])` or `setSort([["name", "asc"]])`; no rules clears the sort. */
function toInstructions(root: HarnessRoot, rules: unknown[]): SortInstruction[] {
    const list = rules.length === 1 && Array.isArray(rules[0]) && Array.isArray(rules[0][0]) ? rules[0] : rules;
    return (list as Array<[string, SortDirection]>).map(([name, dir]) => {
        if (dir !== "asc" && dir !== "desc") {
            throw new Error(`Sort direction must be "asc" or "desc", got "${dir}"`);
        }
        return [root.idOf(name) as SortInstruction[0], dir];
    });
}
