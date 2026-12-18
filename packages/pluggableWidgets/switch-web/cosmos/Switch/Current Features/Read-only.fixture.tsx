import { Demo } from "../../Demo";

export default {
    "Editable, for comparison": () => <Demo value />,
    "Read-only, on": () => <Demo value readOnly />,
    "Read-only, off": () => <Demo readOnly />
};
