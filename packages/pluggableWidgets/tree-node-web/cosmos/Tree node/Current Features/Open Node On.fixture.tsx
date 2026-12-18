import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

const header = { ...defaultSettings, headerType: "custom", openNodeOn: "headerClick" } as const;
const icon = { ...defaultSettings, headerType: "custom", openNodeOn: "iconClick" } as const;

export default {
    "Header is clicked": () => (
        <Demo
            hint="Open node when is Header is clicked: a click anywhere on the header, text and badge included, opens or closes the node. The property is only available with a custom header."
            settings={header}
        />
    ),
    "Icon is clicked": () => (
        <Demo
            hint="Open node when is Icon is clicked: only the icon opens or closes the node, so the header can hold other content. The icon has to be visible for this setting."
            settings={icon}
        />
    )
};
