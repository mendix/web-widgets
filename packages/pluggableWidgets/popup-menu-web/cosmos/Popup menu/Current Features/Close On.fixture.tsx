import { Demo } from "../../Demo";

export default {
    "Click, anywhere": () => (
        <Demo
            readout
            options={{ trigger: "onclick", clickCloseOn: "onClickAnywhere" }}
            hint="Choosing an item closes the menu. A click outside the menu closes it too."
        />
    ),
    "Click, outside": () => (
        <Demo
            readout
            options={{ trigger: "onclick", clickCloseOn: "onClickOutside" }}
            hint="Choosing an item runs its action and the menu stays open, so several items can be chosen in a row. A click outside the menu, a second click on the button or Escape closes it."
        />
    ),
    "Hover, when the pointer leaves": () => (
        <Demo
            readout
            options={{ trigger: "onhover", hoverCloseOn: "onHoverLeave" }}
            hint="The menu closes when the pointer leaves the button and the menu."
        />
    ),
    "Hover, on click outside": () => (
        <Demo
            readout
            options={{ trigger: "onhover", hoverCloseOn: "onClickOutside" }}
            hint="The menu opens on hover but stays open when the pointer leaves. A click outside the menu closes it."
        />
    )
};
