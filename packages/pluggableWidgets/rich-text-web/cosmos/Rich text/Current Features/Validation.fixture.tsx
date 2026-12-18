import { Demo } from "../../Demo";

export default {
    "No message": () => <Demo />,
    "Validation message": () => <Demo validation="The description is required." />
};
