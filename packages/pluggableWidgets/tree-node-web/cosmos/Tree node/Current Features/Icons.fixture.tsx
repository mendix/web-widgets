import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

export default {
    "Right (default)": () => (
        <Demo
            hint="Show icon is Right: a chevron after the header that turns when the node opens."
            settings={defaultSettings}
        />
    ),
    Left: () => (
        <Demo
            hint="Show icon is Left: the chevron comes before the header."
            settings={{ ...defaultSettings, showIcon: "left" }}
        />
    ),
    "No icon": () => (
        <Demo
            hint="Show icon is No: nodes have no icon. They still open when the header is clicked."
            settings={{ ...defaultSettings, showIcon: "no" }}
        />
    ),
    "Icon not animated": () => (
        <Demo
            hint="Animate icon is No: the chevron changes direction at once instead of turning."
            settings={{ ...defaultSettings, animateIcon: false }}
        />
    )
};
