import { Demo } from "../../Demo";

export default {
    "Every second": () => (
        <Demo
            autoplay
            delay={1000}
            hint="Auto play is on with a Delay of 1000 ms, and Infinite loop is on, so it starts over after the last slide. It keeps playing after a click on an arrow."
        />
    ),
    "Every three seconds": () => <Demo autoplay delay={3000} hint="Auto play is on with a Delay of 3000 ms." />,
    "Without loop": () => (
        <Demo
            autoplay
            delay={1000}
            loop={false}
            hint="Auto play is on and Infinite loop is off: it plays to the last slide and stops there."
        />
    ),
    Off: () => <Demo autoplay={false} hint="Auto play is off: the slide changes only when a person moves it." />
};
