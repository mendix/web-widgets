import { Demo } from "../../Demo";

export default {
    "A value that is not a colour": () => <Demo mode="input" value="red" open={false} />,
    "Wrong format for RGB": () => <Demo mode="input" format="rgb" value="#264AE5" open={false} />,
    "Own message": () => (
        <Demo mode="input" value="red" open={false} invalidFormatMessage="Please use a colour such as :colors:" />
    ),
    "Type a wrong value": () => <Demo mode="input" open={false} />
};
