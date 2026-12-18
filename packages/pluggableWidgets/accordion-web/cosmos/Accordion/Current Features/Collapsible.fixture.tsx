import { Demo, shopGroups, withStart } from "../../Demo";

const groups = withStart(shopGroups, ["collapsed", "collapsed", "collapsed"]);

export default {
    Collapsible: () => (
        <Demo
            groups={groups}
            settings={{ collapsible: true }}
            hint="Collapsible is Yes: a click on a header opens or closes its group."
        />
    ),
    "Not collapsible": () => (
        <Demo
            groups={groups}
            settings={{ collapsible: false }}
            hint="Collapsible is No: every group is open, the headers do not react and there are no icons."
        />
    )
};
