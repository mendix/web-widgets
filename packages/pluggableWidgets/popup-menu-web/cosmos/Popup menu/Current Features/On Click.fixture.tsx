import { Demo } from "../../Demo";

export default {
    "Item with an action": () => (
        <Demo
            options={{
                basic: [
                    { caption: "Save", action: "run" },
                    { caption: "Save as copy", action: "run" }
                ]
            }}
            hint="Choosing an item runs its On click action once, then the menu closes."
        />
    ),
    "Item without an action": () => (
        <Demo
            options={{
                basic: [
                    { caption: "Nothing happens", action: "none" },
                    { caption: "Save", action: "run" }
                ]
            }}
            hint="An item without an action runs nothing. The log stays empty."
        />
    ),
    "Action that cannot run": () => (
        <Demo
            options={{
                basic: [
                    { caption: "No access", action: "blocked" },
                    { caption: "Save", action: "run" }
                ]
            }}
            hint="An action that cannot run, for example when the person has no access, is skipped."
        />
    )
};
