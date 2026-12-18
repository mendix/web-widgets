import { Demo, shopGroups, withStart } from "../../Demo";

const single = withStart(shopGroups, ["expanded", "collapsed", "collapsed"]);
const multiple = withStart(shopGroups, ["expanded", "expanded", "collapsed"]);

export default {
    "Single group open": () => (
        <Demo
            groups={single}
            settings={{ expandBehavior: "singleExpanded" }}
            hint="Expanded groups is Single: opening a group closes the one that was open."
        />
    ),
    "Several groups open": () => (
        <Demo
            groups={multiple}
            settings={{ expandBehavior: "multipleExpanded" }}
            hint="Expanded groups is Multiple: each group opens and closes on its own."
        />
    )
};
