import { ReactElement } from "react";
import { Demo } from "../../Demo";
import { defaultSettings } from "../../useTreeNode";

export default function NestedLevels(): ReactElement {
    return (
        <Demo
            hint="Three levels: categories, subcategories and products. Each level is its own Tree node widget, placed in the Children region of the node above it, so each level can have its own settings."
            settings={{ ...defaultSettings, startExpanded: true }}
        />
    );
}
