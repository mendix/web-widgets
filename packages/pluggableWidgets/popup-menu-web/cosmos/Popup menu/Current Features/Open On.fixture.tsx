import { Demo } from "../../Demo";

export default {
    Click: () => (
        <Demo
            readout
            options={{ trigger: "onclick" }}
            hint="The menu opens when the button is clicked. A second click on the button closes it."
        />
    ),
    Hover: () => (
        <Demo
            readout
            options={{ trigger: "onhover", hoverCloseOn: "onHoverLeave" }}
            hint="The menu opens when the pointer moves over the button, and it closes when the pointer leaves."
        />
    )
};
