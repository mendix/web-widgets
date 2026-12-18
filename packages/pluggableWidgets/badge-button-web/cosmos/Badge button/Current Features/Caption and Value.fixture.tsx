import { Demo } from "../../Demo";

const emptyBadge = "The widget still draws the badge when it has no text: a small empty white pill.";

export default {
    "Caption and value": () => <Demo label="Messages" value="3" />,
    "Caption only": () => <Demo label="Messages" note={emptyBadge} />,
    "Value only": () => <Demo value="3" />,
    "Empty value": () => <Demo label="Messages" value="" note={emptyBadge} />,
    Zero: () => <Demo label="Messages" value="0" note="A value of 0 is shown like any other text." />,
    "Long values": () => <Demo label="Messages from the whole team this week" value="99+" />,
    "Text as the value": () => <Demo label="Status" value="New" />
};
