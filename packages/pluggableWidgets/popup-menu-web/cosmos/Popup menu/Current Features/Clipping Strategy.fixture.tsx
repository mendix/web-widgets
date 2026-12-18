import { ReactElement } from "react";
import { Demo } from "../../Demo";

const inBox = (widget: ReactElement): ReactElement => <div className="popupmenu-clip">{widget}</div>;

export default {
    Absolute: () => (
        <Demo
            wrap={inBox}
            options={{ clippingStrategy: "absolute" }}
            hint="The menu is positioned inside the nearest positioned container. This container hides what sticks out, so the menu is cut off at its edge."
        />
    ),
    Fixed: () => (
        <Demo
            wrap={inBox}
            options={{ clippingStrategy: "fixed" }}
            hint="The menu is positioned against the window, so the container no longer cuts it off."
        />
    )
};
