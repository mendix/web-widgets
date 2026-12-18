import type { WebIcon } from "mendix";
import { Demo, shopGroups, withStart } from "../../Demo";

const groups = withStart(shopGroups, ["expanded", "collapsed", "collapsed"]);

const svg = (path: string): WebIcon => ({
    type: "image",
    iconUrl: `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="${path}" fill="none" stroke="#252543" stroke-width="2" stroke-linecap="round"/></svg>`
    )}`
});

const plus = svg("M8 3v10M3 8h10");
const minus = svg("M3 8h10");
const arrow = svg("M3 6l5 5 5-5");

export default {
    "Icon on the right": () => (
        <Demo
            groups={groups}
            settings={{ showIcon: "right" }}
            hint="Show icon is Right: the default arrow sits at the end of the header and turns when the group opens."
        />
    ),
    "Icon on the left": () => (
        <Demo
            groups={groups}
            settings={{ showIcon: "left" }}
            hint="Show icon is Left: the arrow sits before the header text."
        />
    ),
    "No icon": () => (
        <Demo
            groups={groups}
            settings={{ showIcon: "no" }}
            hint="Show icon is No: the header has no icon, and the whole header is still the button."
        />
    ),
    "Your own icon": () => (
        <Demo
            groups={groups}
            settings={{ icon: arrow, animateIcon: true }}
            hint="Animate icon is Yes and Icon is a custom image: it turns when the group opens."
        />
    ),
    "Plus and minus": () => (
        <Demo
            groups={groups}
            settings={{ animateIcon: false, expandIcon: plus, collapseIcon: minus }}
            hint="Animate icon is No: the widget shows the Expand icon on a closed group and the Collapse icon on an open one."
        />
    )
};
