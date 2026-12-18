import { Demo } from "../../Demo";

export default {
    "All tools": () => (
        <Demo
            hint="Rotate left and right, a grayscale switch, zoom, and a Reset button that restores the original picture."
            overrides={{ enableRotation: true, enableGrayscale: true, showResetButton: true }}
        />
    ),
    "Rotation only": () => (
        <Demo
            hint="Only the rotate buttons are shown. A rotation is saved into the picture."
            overrides={{ enableRotation: true, enableGrayscale: false, showResetButton: false, zoomEnabled: false }}
        />
    ),
    "Grayscale only": () => (
        <Demo
            hint="Only the grayscale switch is shown. With it on, the saved picture is black and white."
            overrides={{ enableRotation: false, enableGrayscale: true, showResetButton: false, zoomEnabled: false }}
        />
    ),
    "No tools": () => (
        <Demo
            hint="Every tool is off, so the toolbar is not shown at all."
            overrides={{ enableRotation: false, enableGrayscale: false, showResetButton: false, zoomEnabled: false }}
        />
    )
};
