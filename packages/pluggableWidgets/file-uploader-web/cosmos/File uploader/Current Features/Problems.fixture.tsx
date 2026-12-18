import { Demo } from "../../Demo";

export default {
    "Create action not available": () => (
        <Demo
            options={{ createAction: "unavailable" }}
            autoAdd={["pdf"]}
            hint="If the action that creates the file object can't run, the dropzone shows a message instead of uploading."
        />
    ),
    "Object is never created": () => (
        <Demo
            options={{ createAction: "never", objectCreationTimeout: 2 }}
            autoAdd={["pdf"]}
            hint="If the action doesn't produce an object within the creation timeout (2 seconds here), the upload is marked as failed."
        />
    )
};
