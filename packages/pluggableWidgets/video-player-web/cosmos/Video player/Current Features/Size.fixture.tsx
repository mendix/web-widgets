import { Stage } from "../../Demo";
import { SAMPLE_CLIP } from "../../useVideoPlayer";

export default {
    "16:9": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, heightAspectRatio: "sixteenByNine" }}
            hint="Width 100% of a 640 px box with the aspect ratio 16:9 makes the player 640 × 360 px."
        />
    ),
    "4:3": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, heightAspectRatio: "fourByThree" }}
            hint="Width 100% of a 640 px box with the aspect ratio 4:3 makes the player 640 × 480 px."
        />
    ),
    "3:2": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, heightAspectRatio: "threeByTwo" }}
            hint="Width 100% of a 640 px box with the aspect ratio 3:2 makes the player 640 × 427 px."
        />
    ),
    "21:9": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, heightAspectRatio: "TwentyOneByNine" }}
            hint="Width 100% of a 640 px box with the aspect ratio 21:9 makes the player 640 × 274 px."
        />
    ),
    "1:1": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, heightAspectRatio: "oneByOne" }}
            hint="Width 100% of a 640 px box with the aspect ratio 1:1 makes the player 640 × 640 px."
        />
    ),
    "Width in pixels": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, widthUnit: "pixels", width: 400 }}
            hint="Width 400 px with the aspect ratio 16:9 makes the player 400 × 225 px."
        />
    ),
    "Height in pixels": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, heightUnit: "pixels", height: 300 }}
            hint="Width 100% of a 640 px box and height 300 px make the player 640 × 300 px."
        />
    ),
    "Height as a percentage of the width": () => (
        <Stage
            options={{ url: SAMPLE_CLIP, heightUnit: "percentageOfWidth", height: 40 }}
            hint="Width 100% of a 640 px box and a height of 40% of the width make the player 640 × 256 px."
        />
    ),
    "Height as a percentage of the parent": () => (
        <Stage
            stageHeight={320}
            options={{ url: SAMPLE_CLIP, heightUnit: "percentageOfParent", height: 50 }}
            hint="Width 100% of a 640 px box and a height of 50% of a parent that is 320 px high make the player 640 × 160 px."
        />
    )
};
