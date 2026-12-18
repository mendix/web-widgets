import { Demo } from "../../Demo";

export default {
    "One slide": () => (
        <Demo slidesPerView={1} hint="Slides per view is 1: one slide at a time, one dot for each slide." />
    ),
    "Two slides": () => (
        <Demo
            slidesPerView={2}
            hint="Slides per view is 2 and Slides per group is 1: every step moves one slide, so each step shows the next pair."
        />
    ),
    "Three slides": () => (
        <Demo slidesPerView={3} hint="Slides per view is 3 and Slides per group is 1: every step moves one slide." />
    ),
    "Two slides, move by two": () => (
        <Demo
            slidesPerView={2}
            slidesPerGroup={2}
            hint="Slides per view is 2 and Slides per group is 2: every step moves two slides, and there is one dot for each group."
        />
    ),
    "Three slides, move by two": () => (
        <Demo
            slidesPerView={3}
            slidesPerGroup={2}
            hint="Slides per view is 3 and Slides per group is 2. Because Infinite loop is on, the last step wraps around and shows the first slide again."
        />
    )
};
