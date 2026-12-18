import { Demo } from "../../Demo";

export default {
    "Editable, for comparison": () => <Demo mode="input" open={false} />,
    "Read-only, button": () => <Demo mode="popover" readOnly open={false} />,
    "Read-only, input box": () => <Demo mode="input" readOnly open={false} />,
    "Read-only, inline": () => <Demo mode="inline" readOnly />
};
