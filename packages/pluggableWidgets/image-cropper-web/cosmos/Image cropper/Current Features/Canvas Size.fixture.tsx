import { Demo } from "../../Demo";

export default {
    "Small, 320 × 240": () => (
        <Demo
            hint="The picture scales down to fit a canvas of at most 320 by 240 pixels."
            overrides={{ boundaryWidth: 320, boundaryHeight: 240 }}
        />
    ),
    "Wide, 640 × 300": () => (
        <Demo
            hint="The picture scales to fit inside 640 by 300 pixels, so it is limited by the height."
            overrides={{ boundaryWidth: 640, boundaryHeight: 300 }}
        />
    ),
    "Tall picture, 300 × 500": () => (
        <Demo
            hint="A portrait picture in a canvas of at most 300 by 500 pixels."
            overrides={{ boundaryWidth: 300, boundaryHeight: 500 }}
            sample="portrait"
        />
    )
};
