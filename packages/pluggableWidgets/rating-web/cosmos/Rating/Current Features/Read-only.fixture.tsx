import { Demo } from "../../Demo";

export default {
    "Editable, for comparison": () => <Demo value={4} />,
    "Read-only, with a score": () => <Demo value={4} readOnly />,
    "Read-only, no score": () => <Demo readOnly />
};
