import { Demo } from "../../Demo";

export default {
    "Without an action": () => <Demo showLog />,
    "With an action": () => <Demo showLog withAction />
};
