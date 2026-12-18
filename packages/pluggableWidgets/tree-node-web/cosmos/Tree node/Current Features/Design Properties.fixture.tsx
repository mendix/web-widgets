import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

const expanded = { ...defaultSettings, startExpanded: true };

export default {
    "Borders: horizontal": () => (
        <Demo
            hint="The Borders design property set to Horizontal adds the class widget-tree-node-bordered-horizontal: a line under each header."
            settings={{ ...expanded, className: "widget-tree-node-bordered-horizontal" }}
        />
    ),
    "Borders: both": () => (
        <Demo
            hint="Borders set to Both adds widget-tree-node-bordered-all: a frame around the tree, with lines between the nodes."
            settings={{ ...expanded, className: "widget-tree-node-bordered-all" }}
        />
    ),
    "Borders: none": () => (
        <Demo
            hint="Borders set to None adds widget-tree-node-bordered-none: no lines at all."
            settings={{ ...expanded, className: "widget-tree-node-bordered-none" }}
        />
    ),
    Hover: () => (
        <Demo
            hint="The Hover design property adds widget-tree-node-hover: the header under the pointer is highlighted. Move the pointer over a node."
            settings={{ ...expanded, className: "widget-tree-node-hover" }}
        />
    )
};
