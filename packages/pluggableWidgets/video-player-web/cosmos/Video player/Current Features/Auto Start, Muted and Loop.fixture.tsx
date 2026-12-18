import { Stage } from "../../Demo";
import { SAMPLE_CLIP } from "../../useVideoPlayer";

export default {
    "Auto start off": () => (
        <Stage options={{ url: SAMPLE_CLIP }} hint="Auto start is off, so the video waits for a person to play it." />
    ),
    "Auto start, muted": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, autoStart: true, muted: true }}
            hint="Auto start with Muted starts the video when the page loads."
        />
    ),
    "Auto start, with sound": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, autoStart: true }}
            hint="Auto start without Muted. Browsers decide whether a video with sound may start by itself, so the readout shows what this browser did."
        />
    ),
    Muted: () => <Stage options={{ url: SAMPLE_CLIP, muted: true }} hint="Muted starts the video without sound." />,
    "Loop on": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, autoStart: true, muted: true, loop: true }}
            hint="With Loop the video starts again when it ends."
        />
    ),
    "Loop off": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, autoStart: true, muted: true }}
            hint="Without Loop the video stops at the end."
        />
    )
};
