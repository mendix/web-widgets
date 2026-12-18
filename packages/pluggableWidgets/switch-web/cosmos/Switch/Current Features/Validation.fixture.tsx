import { Demo } from "../../Demo";

export default {
    "No message": () => <Demo />,
    "With a validation message": () => <Demo validation="Notifications must be turned on." />
};
