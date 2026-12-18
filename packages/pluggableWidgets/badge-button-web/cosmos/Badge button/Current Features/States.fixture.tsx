import { dynamic } from "@mendix/widget-plugin-test-utils";
import { Demo } from "../../Demo";

const empty =
    "While a text is loading or unavailable the widget shows it empty, and the badge is still drawn without text.";

export default {
    "Texts available": () => <Demo label="Messages" value="3" />,
    "Value loading": () => <Demo label="Messages" value={dynamic.loading<string>()} note={empty} />,
    "Caption loading": () => <Demo label={dynamic.loading<string>()} value="3" note={empty} />,
    "Value unavailable": () => <Demo label="Messages" value={dynamic.unavailable<string>()} note={empty} />,
    "Both unavailable": () => (
        <Demo label={dynamic.unavailable<string>()} value={dynamic.unavailable<string>()} note={empty} />
    )
};
