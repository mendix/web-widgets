import { Demo } from "../../Demo";

export default {
    "Default texts": () => (
        <Demo
            hint="Without texts from the developer, the widget uses its own English texts."
            overrides={{ enableGrayscale: true }}
            showSaved={false}
        />
    ),
    "Own texts": () => (
        <Demo
            hint="The developer sets the button captions and the labels read by a screen reader."
            overrides={{
                enableGrayscale: true,
                grayscaleCaption: "Black and white",
                resetCaption: "Start over",
                zoomCaption: "Magnify",
                rotateLeftLabel: "Turn the picture left",
                rotateRightLabel: "Turn the picture right",
                grayscaleAriaLabel: "Switch black and white",
                resetAriaLabel: "Restore the original picture",
                zoomAriaLabel: "Magnify the picture"
            }}
            showSaved={false}
        />
    )
};
