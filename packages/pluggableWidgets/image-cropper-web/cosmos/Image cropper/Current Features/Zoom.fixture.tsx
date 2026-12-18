import { Demo } from "../../Demo";

export default {
    "Slider and Ctrl wheel": () => (
        <Demo
            hint="The zoom slider is shown, and the mouse wheel zooms while Ctrl is held. This is the default."
            overrides={{ zoomEnabled: true, showZoomSlider: true, wheelZoomMode: "onWithCtrl" }}
        />
    ),
    "Wheel always zooms": () => (
        <Demo hint="The mouse wheel zooms the picture without a key." overrides={{ wheelZoomMode: "on" }} />
    ),
    "Slider only": () => (
        <Demo hint="The wheel does not zoom. The slider is the only way." overrides={{ wheelZoomMode: "off" }} />
    ),
    "Zoom from 1 to 2": () => <Demo hint="The slider goes from 1× to 2×." overrides={{ minZoom: 1, maxZoom: 2 }} />,
    "Zoom off": () => (
        <Demo hint="Zoom is switched off: no slider, and the wheel does nothing." overrides={{ zoomEnabled: false }} />
    )
};
