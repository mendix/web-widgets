import { ReactElement } from "react";
import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

export default function EndNodes(): ReactElement {
    return (
        <Demo
            hint="Has children is an expression for each item. When it is No, the node is an end node: it has no icon and nothing to open. Here Sofas and Gift cards are end nodes next to nodes that open."
            settings={{ ...defaultSettings, startExpanded: true }}
        />
    );
}
