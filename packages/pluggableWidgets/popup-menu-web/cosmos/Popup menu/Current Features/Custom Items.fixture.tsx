import { Demo } from "../../Demo";
import { PersonItem } from "../../items";

export default {
    "Items built from widgets": () => (
        <Demo
            options={{
                advancedMode: true,
                custom: [
                    { label: "Ana Ribeiro", content: <PersonItem name="Ana Ribeiro" role="Designer" /> },
                    { label: "Leo Costa", content: <PersonItem name="Leo Costa" role="Developer" /> },
                    { label: "Mia Jansen", content: <PersonItem name="Mia Jansen" role="Product owner" /> }
                ]
            }}
            hint="With the advanced options on, each item is built from widgets instead of a caption. The whole item is the click area."
        />
    ),
    "Hidden item": () => (
        <Demo
            options={{
                advancedMode: true,
                custom: [
                    { label: "Ana Ribeiro", content: <PersonItem name="Ana Ribeiro" role="Designer" /> },
                    { label: "Leo Costa", content: <PersonItem name="Leo Costa" role="Developer" />, visible: false },
                    { label: "Mia Jansen", content: <PersonItem name="Mia Jansen" role="Product owner" /> }
                ]
            }}
            hint="A custom item also has a Visible expression. Leo Costa is left out here because it is false."
        />
    ),
    "Item without an action": () => (
        <Demo
            options={{
                advancedMode: true,
                custom: [
                    { label: "Ana Ribeiro", content: <PersonItem name="Ana Ribeiro" role="Designer" /> },
                    {
                        label: "Information only",
                        content: <PersonItem name="Information only" role="no action" />,
                        action: "none"
                    }
                ]
            }}
            hint="An item without an action still closes the menu when it is chosen, if the menu closes on a click anywhere."
        />
    )
};
