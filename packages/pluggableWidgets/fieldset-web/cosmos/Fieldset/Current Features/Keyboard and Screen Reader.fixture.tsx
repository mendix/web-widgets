import { Demo } from "../../Demo";

export default {
    "Group name": () => (
        <Demo
            legend="Address"
            hint="A screen reader announces a group named Address when someone moves into it, because the legend names the fieldset."
        />
    ),
    "Without a legend": () => (
        <Demo hint="Without a legend the group has no name, so a screen reader announces only the fields." />
    ),
    "The legend does not collapse": () => (
        <Demo
            legend="Address"
            hint="Clicking the legend or pressing Enter or Space on it does nothing. The content stays visible. For content that collapses, use the Accordion."
        />
    ),
    "Moving through the fields": () => (
        <Demo legend="Address" hint="Tab moves through the fields of the group in order. The legend is not a stop." />
    )
};
