import { ReactElement } from "react";
import { Demo, Readout } from "../../Demo";
import { catalogue } from "../../treeData";
import { defaultSettings, NestedTree } from "../../useTreeNode";

const settings = { ...defaultSettings, startExpanded: false };

export default function Keyboard(): ReactElement {
    return (
        <Demo
            hint="Press Tab to reach the first node. Enter and Space open or close the focused node. The up and down arrows move to the previous and next visible node, Home and End go to the first and last, the right arrow opens a closed node or moves into an open one, and the left arrow closes an open node or moves back to its parent."
            settings={settings}
        >
            <Readout title="What the widget says about each node">
                <NestedTree branches={catalogue} settings={settings} />
            </Readout>
        </Demo>
    );
}
