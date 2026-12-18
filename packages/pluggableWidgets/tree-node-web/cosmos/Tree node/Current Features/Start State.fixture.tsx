import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

const collapsed = defaultSettings;
const expanded = { ...defaultSettings, startExpanded: true };

export default {
    Collapsed: () => (
        <Demo
            hint="Start expanded is No: every node starts closed, so only the first level is on the page."
            settings={collapsed}
        />
    ),
    "Start expanded": () => (
        <Demo
            hint="Start expanded is Yes: the nodes open on their own. Each level is its own widget with its own setting, so here every level starts open."
            settings={expanded}
        />
    )
};
