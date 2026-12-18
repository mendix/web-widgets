import { Demo } from "../../Demo";

export default {
    Text: () => <Demo legend="Address" hint="The text of the Legend property sits above the fields of the group." />,
    "Long text": () => (
        <Demo
            legend="Address where the invoice and all the documents of this order are sent after the order is approved"
            hint="A long legend wraps to more lines, and the fields stay below it."
        />
    ),
    "Text with values": () => (
        <Demo
            legend="Address of Amy Chen (customer 10482)"
            hint="The Legend is a text template, so a developer can put attribute values in it. The widget shows the text it gets."
        />
    ),
    "Empty text": () => (
        <Demo legend="" hint="An empty legend draws nothing, and the fields are grouped without a heading." />
    ),
    "No legend": () => <Demo hint="The Legend property is optional. Without one the group has no heading." />,
    Loading: () => (
        <Demo legend="Address" status="loading" hint="While the legend text loads, the widget draws no legend." />
    ),
    Unavailable: () => (
        <Demo
            legend="Address"
            status="unavailable"
            hint="When the legend text is unavailable, the widget draws no legend."
        />
    )
};
