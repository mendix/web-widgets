import { Demo } from "../../Demo";

export default {
    "Repeat without objects": () => (
        <Demo
            showMarkup
            repeat
            repeatRows={[]}
            hint="When the data source has no objects, a repeating widget draws nothing."
        />
    ),
    "Repeat, data source loading": () => (
        <Demo
            showMarkup
            repeat
            repeatStatus="loading"
            hint="While the data source loads, a repeating widget draws nothing yet."
        />
    ),
    "HTML still loading": () => (
        <Demo
            showMarkup
            mode="innerHTML"
            htmlStatus="loading"
            hint="While the HTML text loads, the element is drawn and stays empty."
        />
    ),
    "HTML not available": () => (
        <Demo
            showMarkup
            mode="innerHTML"
            htmlStatus="unavailable"
            hint="When the HTML text is not available, the element is drawn and stays empty."
        />
    )
};
