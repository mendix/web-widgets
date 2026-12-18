import { Demo } from "../../Demo";

export default {
    "PNG, original size": () => (
        <Demo
            hint="The saved picture is a PNG with the pixels of the source picture. Compare its size with the box on the screen."
            overrides={{ outputFormat: "png", outputSize: "original" }}
        />
    ),
    "JPEG, quality 0.9": () => (
        <Demo
            hint="The saved picture is a JPEG. A higher quality gives a sharper and larger file."
            overrides={{ outputFormat: "jpeg", outputQuality: 0.9 }}
        />
    ),
    "JPEG, quality 0.3": () => (
        <Demo
            hint="The same crop at a low quality gives a smaller file. Move the box to compare the file size with the 0.9 page."
            overrides={{ outputFormat: "jpeg", outputQuality: 0.3 }}
        />
    ),
    "PNG, canvas size": () => (
        <Demo
            hint="Viewport size: the saved picture has the size of the canvas on the screen, not of the source picture."
            overrides={{ outputFormat: "png", outputSize: "viewport" }}
        />
    )
};
