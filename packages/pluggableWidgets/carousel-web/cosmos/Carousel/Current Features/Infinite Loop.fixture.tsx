import { Demo } from "../../Demo";

export default {
    "Loop on": () => (
        <Demo
            loop
            hint="Infinite loop is on. Next on the last slide goes back to the first, and Previous works on the first slide."
        />
    ),
    "Loop off": () => (
        <Demo
            loop={false}
            hint="Infinite loop is off. Previous is disabled on the first slide and Next is disabled on the last. Pressing a disabled arrow does nothing."
        />
    )
};
