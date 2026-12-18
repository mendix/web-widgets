import { Demo } from "../../Demo";

export default {
    "Default circle": () => <Demo hint="Without an Icon, each event has a circle on the line." />,
    "Icon property": () => (
        <Demo
            icon={{ type: "glyph", iconClass: "glyphicon-ok" }}
            hint="With the Icon property set, every event shows the icon instead of the circle. The catalogue replaces Mendix's Icon component with a stand-in, so the icon appears as a ring here. In an app it is the glyph."
        />
    )
};
