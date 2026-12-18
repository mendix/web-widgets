import { Demo } from "../../Demo";

export default {
    Name: () => (
        <Demo
            legend="Address"
            name="addressGroup"
            hint="The Name property is written to the name attribute of the fieldset element."
        />
    ),
    "Tab index 0": () => (
        <Demo
            legend="Address"
            tabIndex={0}
            hint="With a tab index of 0 the group itself gets a stop when someone presses Tab, before the fields in it."
        />
    ),
    "Tab index not set": () => (
        <Demo
            legend="Address"
            hint="Without a tab index the group has no stop of its own. Tab goes straight to the first field."
        />
    )
};
