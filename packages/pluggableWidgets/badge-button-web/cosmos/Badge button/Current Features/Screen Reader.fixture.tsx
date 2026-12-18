import { Demo } from "../../Demo";

export default {
    "Caption and value": () => (
        <Demo
            label="Messages"
            value="3"
            note="A screen reader announces this button as “Messages 3”: the caption, then the badge value."
        />
    ),
    "Caption only": () => (
        <Demo label="Messages" note="Without a value the button is announced by its caption alone: “Messages”." />
    ),
    "Value only": () => <Demo value="3" note="Without a caption the button is announced as “3”." />
};
