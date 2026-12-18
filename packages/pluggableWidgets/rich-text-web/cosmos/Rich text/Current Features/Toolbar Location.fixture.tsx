import { Demo } from "../../Demo";

export default {
    Top: () => <Demo overrides={{ toolbarLocation: "top" }} />,
    Bottom: () => <Demo overrides={{ toolbarLocation: "bottom" }} />,
    Auto: () => <Demo overrides={{ toolbarLocation: "auto" }} />,
    Hidden: () => <Demo overrides={{ toolbarLocation: "hide" }} />
};
