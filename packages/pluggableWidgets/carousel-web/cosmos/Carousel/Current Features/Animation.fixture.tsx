import { Demo } from "../../Demo";

export default {
    "Animation on": () => (
        <Demo animation hint="Animation is on with one slide in view: the slides fade into each other." />
    ),
    "Animation off": () => (
        <Demo animation={false} hint="Animation is off: the slides slide sideways instead of fading." />
    ),
    "Two slides in view": () => (
        <Demo
            animation
            slidesPerView={2}
            hint="With more than one slide in view the slides always slide sideways, so Animation has no effect. Studio Pro hides the setting then."
        />
    )
};
