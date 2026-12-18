import { Demo } from "../../Demo";

export default {
    "Choose in the picker": () => <Demo showLog withAction />,
    "Type in the input box": () => <Demo mode="input" showLog withAction open={false} />,
    "Without an action": () => <Demo showLog />
};
