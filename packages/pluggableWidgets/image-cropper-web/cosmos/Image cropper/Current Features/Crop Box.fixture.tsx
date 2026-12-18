import { Demo } from "../../Demo";

export default {
    "Starts at 30%": () => (
        <Demo
            hint="The box first covers 30% of the largest box that fits the picture."
            overrides={{ initialCropSize: 30 }}
        />
    ),
    "Starts at 80%": () => (
        <Demo hint="80% is the default size of the box when it first appears." overrides={{ initialCropSize: 80 }} />
    ),
    "Starts at 100%": () => (
        <Demo hint="The box first covers the whole picture." overrides={{ initialCropSize: 100 }} />
    ),
    "Fixed size": () => (
        <Demo
            hint="Resizable handles are off. The box has no handles and stays where it first appeared, so nothing can be changed here."
            overrides={{ resizableEnabled: false }}
        />
    )
};
