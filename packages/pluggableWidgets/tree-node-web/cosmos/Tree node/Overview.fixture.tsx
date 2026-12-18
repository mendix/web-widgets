import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { catalogue, catalogueRows } from "../treeData";
import { PaneSettings, treeNodePaneTitle, treeNodeTabs } from "../treeNodePane";
import { defaultSettings, NestedTree, ParentTree } from "../useTreeNode";

const initial: PaneSettings = { ...defaultSettings, parentAssociation: false };

export default function Overview(): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<PaneSettings>(initial);
    const [applied, setApplied] = useState(settings);
    const tabs = treeNodeTabs(settings, (key, value) => {
        const next = { ...settings, [key]: value };
        setSettings(next);
        if (errorsIn(treeNodeTabs(next)).length === 0) {
            setApplied(next);
        }
    });
    return (
        <StudioPro title={treeNodePaneTitle} tabs={tabs} defaultOpen>
            <p className="proto-idea">
                <strong>What the Tree node is for.</strong> It shows a hierarchy that opens and closes level by level,
                like a category tree or a folder structure. A Mendix developer binds it to a list, writes the header of
                each node as text or with widgets, and then either places another Tree node in the Children region for
                the next level, or sets a parent association so one widget builds the whole tree, to any depth. A node
                opens when its header or only its icon is clicked, and the arrow keys move through the tree.
            </p>
            <div className="tn-demo">
                {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
                {applied.parentAssociation ? (
                    <ParentTree key={JSON.stringify(applied)} rows={catalogueRows} settings={applied} />
                ) : (
                    <NestedTree key={JSON.stringify(applied)} branches={catalogue} settings={applied} />
                )}
            </div>
        </StudioPro>
    );
}
