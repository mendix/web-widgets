import { Demo } from "../../Demo";
import { catalogueRows } from "../../treeData";
import { defaultSettings, ParentTree } from "../../useTreeNode";

export default {
    Collapsed: () => (
        <Demo
            hint="Parent association is set: one widget builds the whole tree from a list where each item points to its parent, to any depth. No levels are nested by hand."
            settings={defaultSettings}
        >
            <ParentTree rows={catalogueRows} settings={defaultSettings} />
        </Demo>
    ),
    "Start expanded": () => (
        <Demo hint="Start expanded is Yes: the nodes with children open on their own." settings={defaultSettings}>
            <ParentTree rows={catalogueRows} settings={{ ...defaultSettings, startExpanded: true }} />
        </Demo>
    ),
    "Content in each node": () => (
        <Demo
            hint="The Children region adds content to every node that opens, above its child nodes. Here a line of text."
            settings={defaultSettings}
        >
            <ParentTree
                rows={catalogueRows}
                settings={{ ...defaultSettings, startExpanded: true }}
                extra={row => <p className="tn-extra">Everything in {row.title}</p>}
            />
        </Demo>
    ),
    "No data": () => (
        <Demo hint="The list is empty, so the widget shows the No data message." settings={defaultSettings}>
            <ParentTree rows={[]} settings={defaultSettings} noDataMessage="No categories yet" />
        </Demo>
    )
};
