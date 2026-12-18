import { Demo } from "../../Demo";

export default {
    "Action after each crop": () => (
        <Demo
            hint="The widget saves the cropped picture, then runs the On crop action. Move or resize the box and watch the log."
            overrides={{ onCrop: "microflow" }}
            showLog
        />
    )
};
