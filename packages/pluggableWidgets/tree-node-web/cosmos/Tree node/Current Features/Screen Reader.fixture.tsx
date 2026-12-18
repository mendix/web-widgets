import { Demo, Readout } from "../../Demo";
import { catalogue, catalogueRows } from "../../treeData";
import { defaultSettings, NestedTree, ParentTree } from "../../useTreeNode";

const open = { ...defaultSettings, startExpanded: true };

export default {
    "Levels nested by hand": () => (
        <Demo
            hint="The widget marks the whole tree as a tree, each node as a tree item and each group of child nodes as a group. Content of a closed node is hidden from screen readers. Every node is a tab stop, and an end node carries aria-expanded when the levels are nested by hand but not with a parent association. The table shows what a screen reader gets, and it changes as you open and close nodes."
            settings={open}
        >
            <Readout title="What the widget says about each node">
                <NestedTree branches={catalogue} settings={open} />
            </Readout>
        </Demo>
    ),
    "Parent association": () => (
        <Demo hint="The same markup when one widget builds the tree from a parent association." settings={open}>
            <Readout title="What the widget says about each node">
                <ParentTree rows={catalogueRows} settings={open} />
            </Readout>
        </Demo>
    )
};
