import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

const text = defaultSettings;
const custom = { ...defaultSettings, headerType: "custom" } as const;

export default {
    "Text header": () => (
        <Demo
            hint="Header type is Text: the widget writes the header caption you give it, here the name of the category."
            settings={text}
        />
    ),
    "Custom header": () => (
        <Demo
            hint="Header type is Custom: the developer puts any widgets in the header, here a bold name and a badge with the number of subcategories."
            settings={custom}
        />
    )
};
