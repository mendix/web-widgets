import { Demo } from "../../Demo";
import { samples } from "../../samples";

export default {
    "With text": () => <Demo hint="The attribute has a value." markdown={samples["Help article"]} />,
    "Empty text": () => (
        <Demo hint="The attribute is available and holds an empty string. The widget renders no content." markdown="" />
    ),
    "No value": () => (
        <Demo hint="The attribute is available and has no value. The widget renders no content." markdown={undefined} />
    ),
    Loading: () => (
        <Demo
            hint="The attribute is still loading. Instead of text the widget shows a placeholder box with the class mx-progress, and the theme draws nothing in it here."
            markdown="Text that has not arrived yet."
            status="loading"
        />
    ),
    Unavailable: () => (
        <Demo
            hint="The attribute is not available, for example when there is no object to read it from. The widget shows the same placeholder box as while loading."
            markdown="Text that cannot be read."
            status="unavailable"
        />
    )
};
