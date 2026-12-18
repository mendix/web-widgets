import { Demo } from "../../Demo";

export default {
    "Editable, for comparison": () => <Demo />,
    "Read-only, text": () => <Demo readOnly overrides={{ readOnlyStyle: "text" }} />,
    "Read-only, bordered": () => <Demo readOnly overrides={{ readOnlyStyle: "bordered" }} />,
    "Read-only, read panel": () => <Demo readOnly overrides={{ readOnlyStyle: "readPanel" }} />
};
