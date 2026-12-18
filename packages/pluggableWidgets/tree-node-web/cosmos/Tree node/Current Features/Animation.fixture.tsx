import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

export default {
    Animated: () => (
        <Demo
            hint="Animate is Yes: the content of a node slides open and closed."
            settings={{ ...defaultSettings, animate: true }}
        />
    ),
    "Not animated": () => (
        <Demo
            hint="Animate is No: the content appears and disappears at once."
            settings={{ ...defaultSettings, animate: false }}
        />
    )
};
