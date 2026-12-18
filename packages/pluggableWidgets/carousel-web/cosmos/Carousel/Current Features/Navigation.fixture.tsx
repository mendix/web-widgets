import { Demo } from "../../Demo";

export default {
    "Arrows and dots": () => (
        <Demo hint="Navigation controls and Pagination are both on: an arrow on each side and one dot for each slide. A click on an arrow or a dot changes the slide." />
    ),
    "Arrows only": () => <Demo showPagination={false} hint="Pagination is off, so there are no dots." />,
    "Dots only": () => <Demo navigation={false} hint="Navigation controls are off, so there are no arrows." />,
    "No controls": () => (
        <Demo
            navigation={false}
            showPagination={false}
            hint="Both are off: the widget shows only the slides. A person can still drag them or use the keyboard."
        />
    )
};
