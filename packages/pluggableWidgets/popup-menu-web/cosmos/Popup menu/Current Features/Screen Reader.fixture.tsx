import { Demo } from "../../Demo";

export default {
    "Menu closed": () => (
        <Demo
            open={false}
            readout
            showLog={false}
            hint="The widget puts aria-haspopup, aria-expanded and aria-controls on the button inside the trigger, because that is the element a screen reader reaches. The values below are read from the page."
        />
    ),
    "Menu open": () => (
        <Demo
            readout
            showLog={false}
            hint="With the menu open, the button says it is expanded and points at the menu. The menu has the role menu and its buttons the role menuitem."
        />
    )
};
