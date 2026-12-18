import { Demo } from "../../Demo";

export default {
    "One slide": () => (
        <Demo hint="Press on the slide and drag it sideways with the mouse. A short drag springs back; a longer one moves to the next or the previous slide." />
    ),
    "Two slides": () => (
        <Demo
            slidesPerView={2}
            hint="Press on a slide and drag it sideways with the mouse. A short drag springs back; a longer one moves the slides by one step."
        />
    )
};
