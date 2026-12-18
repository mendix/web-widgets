import { Demo } from "../../Demo";

export default {
    Free: () => (
        <Demo hint="Free: the box can have any shape. Drag a corner to change its width and height separately." />
    ),
    "1:1": () => <Demo hint="The box stays square, whichever corner you drag." overrides={{ aspectRatio: "square" }} />,
    "16:9": () => <Demo hint="The box keeps a 16 by 9 shape." overrides={{ aspectRatio: "landscape16x9" }} />,
    "4:3": () => <Demo hint="The box keeps a 4 by 3 shape." overrides={{ aspectRatio: "landscape4x3" }} />,
    "3:4": () => (
        <Demo hint="The box keeps a 3 by 4 shape, which is tall." overrides={{ aspectRatio: "portrait3x4" }} />
    ),
    "Custom, 2:1": () => (
        <Demo
            hint="Custom: the developer gives a width and a height as expressions. Here they are 2 and 1."
            overrides={{ aspectRatio: "custom", customAspectWidth: 2, customAspectHeight: 1 }}
        />
    )
};
