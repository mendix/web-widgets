import { Demo, shopGroups, withStart } from "../../Demo";
import type { GroupSpec } from "../../useAccordion";

const dynamic: GroupSpec[] = shopGroups.map((group, index) => ({
    ...group,
    start: "dynamic",
    startCollapsed: index !== 1
}));

export default {
    "All collapsed": () => (
        <Demo
            groups={withStart(shopGroups, ["collapsed", "collapsed", "collapsed"])}
            hint="Start as is Collapsed for every group."
        />
    ),
    "First group expanded": () => (
        <Demo
            groups={withStart(shopGroups, ["expanded", "collapsed", "collapsed"])}
            hint="Start as is Expanded for the first group and Collapsed for the others."
        />
    ),
    "All expanded": () => (
        <Demo
            groups={withStart(shopGroups, ["expanded", "expanded", "expanded"])}
            settings={{ expandBehavior: "multipleExpanded" }}
            hint="Start as is Expanded for every group, which needs Expanded groups set to Multiple."
        />
    ),
    "From an expression": () => (
        <Demo
            groups={dynamic}
            hint="Start as is Dynamic: an expression decides for each group. Here only the second group returns false for Start as collapsed."
        />
    )
};
