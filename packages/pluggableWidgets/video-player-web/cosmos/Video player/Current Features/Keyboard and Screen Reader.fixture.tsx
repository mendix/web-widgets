import { Stage } from "../../Demo";
import { SAMPLE_CLIP } from "../../useVideoPlayer";

export default {
    Title: () => (
        <Stage
            options={{ url: SAMPLE_CLIP, title: "Product tour" }}
            hint="The title is set on the video element, so a screen reader can say what the video is about. Hosted videos get it as the title of their iframe."
        />
    ),
    "Tab index 0": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, tabIndex: 0 }}
            hint="With Tab index 0 the player's box is a stop of its own: Tab reaches the box first and the video after it."
        />
    ),
    Keyboard: () => (
        <Stage
            options={{ url: SAMPLE_CLIP }}
            hint="Tab reaches the video. Space plays and pauses it, and the Up and Down arrows change the volume. The video has no label of its own: without a title a screen reader has nothing to say about it."
        />
    )
};
