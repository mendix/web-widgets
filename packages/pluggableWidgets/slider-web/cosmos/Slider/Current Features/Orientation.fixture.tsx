import { Demo } from "../../useSlider";

export default {
    Horizontal: () => <Demo hint="The default." />,
    "Vertical, height in pixels": () => (
        <Demo
            hint="The slider is 220 pixels high."
            overrides={{ orientation: "vertical", heightUnit: "pixels", height: 220 }}
            height={260}
        />
    ),
    "Vertical, height as a percentage": () => (
        <Demo
            hint="The slider takes 80% of its parent, which is 260 pixels high here. A vertical slider needs a parent or a height that is fixed."
            overrides={{ orientation: "vertical", heightUnit: "percentage", height: 80 }}
            height={260}
        />
    )
};
