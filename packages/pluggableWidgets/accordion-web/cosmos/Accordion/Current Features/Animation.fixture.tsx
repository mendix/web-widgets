import { Demo, shopGroups, withStart } from "../../Demo";

const groups = withStart(shopGroups, ["expanded", "collapsed", "collapsed"]);

export default {
    Animated: () => (
        <Demo groups={groups} settings={{ animate: true }} hint="Animate is Yes: the content slides open and closed." />
    ),
    "Not animated": () => (
        <Demo
            groups={groups}
            settings={{ animate: false }}
            hint="Animate is No: the content appears and disappears at once."
        />
    )
};
