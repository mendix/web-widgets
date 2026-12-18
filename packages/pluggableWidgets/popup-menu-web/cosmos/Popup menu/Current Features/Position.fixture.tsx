import { Demo } from "../../Demo";

export default {
    Bottom: () => (
        <Demo options={{ position: "bottom" }} hint="The menu opens below the button. This is the default." />
    ),
    Top: () => <Demo options={{ position: "top" }} hint="The menu opens above the button." />,
    Left: () => <Demo options={{ position: "left" }} hint="The menu opens to the left of the button." />,
    Right: () => <Demo options={{ position: "right" }} hint="The menu opens to the right of the button." />
};
