import { Stage } from "../../Demo";
import { SAMPLE_CLIP, SAMPLE_POSTER } from "../../useVideoPlayer";

export default {
    "No poster": () => (
        <Stage
            options={{ url: SAMPLE_CLIP }}
            hint="Without a poster the widget sets the video to preload everything (auto), and the video shows its first frame."
        />
    ),
    "Poster from a text": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, poster: SAMPLE_POSTER }}
            hint="The poster is an image shown until the video starts. With a poster the widget sets the video to preload only its details (metadata)."
        />
    ),
    "Poster from an expression": () => (
        <Stage
            options={{ type: "expression", url: SAMPLE_CLIP, poster: SAMPLE_POSTER }}
            hint="With the type Expression the address and the poster come from expressions."
        />
    )
};
