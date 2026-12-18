import { Demo } from "../../Demo";

const statusBar = { enableStatusBar: true } as const;

export default {
    Off: () => <Demo />,
    "Word count": () => <Demo overrides={{ ...statusBar, statusBarContent: "wordCount" }} />,
    "Character count": () => <Demo overrides={{ ...statusBar, statusBarContent: "characterCount" }} />,
    "Character count, with HTML": () => <Demo overrides={{ ...statusBar, statusBarContent: "characterCountHtml" }} />
};
