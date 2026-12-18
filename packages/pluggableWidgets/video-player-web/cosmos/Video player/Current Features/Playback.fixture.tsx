import { Stage } from "../../Demo";
import { SAMPLE_CLIP } from "../../useVideoPlayer";

export default {
    "Controls shown": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, showControls: true }}
            hint="The video has the browser's own controls. Click the video, or focus it and press Space, to play and pause. The readout is read from the video element."
        />
    ),
    "Controls hidden": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, showControls: false }}
            hint="With Show controls off the video has no controls, and a click or the Space key does not play it."
        />
    ),
    "Controls hidden, auto start": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, showControls: false, autoStart: true, muted: true, loop: true }}
            hint="Without controls a video can only start by itself: Auto start with Muted and Loop plays it over and over."
        />
    )
};
