import { Demo } from "../../Demo";

const none = {
    history: false,
    fontStyle: false,
    fontScript: false,
    fontColor: false,
    list: false,
    indent: false,
    embed: false,
    align: false,
    code: false,
    header: false,
    view: false,
    remove: false,
    tableBetter: false,
    helpButton: false
};

export default {
    Basic: () => <Demo overrides={{ preset: "basic" }} />,
    Standard: () => <Demo overrides={{ preset: "standard" }} />,
    Full: () => <Demo overrides={{ preset: "full" }} />,
    "Custom, groups": () => (
        <Demo
            overrides={{
                preset: "custom",
                toolbarConfig: "basic",
                ...none,
                history: true,
                fontStyle: true,
                list: true
            }}
        />
    ),
    "Custom, own buttons": () => (
        <Demo
            overrides={{
                preset: "custom",
                toolbarConfig: "advanced",
                advancedConfig: [
                    { ctItemType: "bold" },
                    { ctItemType: "italic" },
                    { ctItemType: "separator" },
                    { ctItemType: "link" },
                    { ctItemType: "separator" },
                    { ctItemType: "undo" },
                    { ctItemType: "redo" }
                ]
            }}
        />
    )
};
