import { Demo } from "../../Demo";

export default {
    Editable: () => <Demo />,
    "Read-only": () => <Demo options={{ readOnly: true }} />,
    "Validation on the lower value": () => <Demo options={{ lowerValidation: "The lowest price must be below 60." }} />,
    "Validation on the upper value": () => (
        <Demo options={{ upperValidation: "The highest price must be at least 80." }} />
    ),
    "Values loading": () => <Demo options={{ loading: true }} />
};
