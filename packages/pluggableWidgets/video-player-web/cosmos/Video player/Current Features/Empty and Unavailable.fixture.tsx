import { Stage } from "../../Demo";

const message = "The widget shows its own message, “The video failed to load :(”, and hides the controls.";

export default {
    "No address": () => <Stage options={{ url: "" }} hint={`The address is empty. ${message}`} />,
    "File that does not exist": () => (
        <Stage
            options={{ url: "missing-video.mp4" }}
            hint={`The address points to a file that is not there. ${message}`}
        />
    ),
    "Address still loading": () => (
        <Stage
            options={{ urlStatus: "loading" }}
            hint={`The address has not arrived yet. The widget has no loading state of its own, so it shows the same message until the address is there.`}
        />
    ),
    "Address not available": () => (
        <Stage options={{ urlStatus: "unavailable" }} hint={`The address has no value. ${message}`} />
    )
};
