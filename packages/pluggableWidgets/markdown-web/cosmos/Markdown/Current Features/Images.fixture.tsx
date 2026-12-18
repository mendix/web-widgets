import { ReactElement, useMemo } from "react";
import { Demo } from "../../Demo";
import { pngDataUrl } from "../../useMarkdown";

function Image({
    width,
    height,
    hint,
    title
}: {
    width: number;
    height: number;
    hint: string;
    title?: string;
}): ReactElement {
    const url = useMemo(() => pngDataUrl(width, height), [width, height]);
    const titlePart = title ? ` "${title}"` : "";
    return (
        <Demo
            hint={hint}
            markdown={`![A dark square with its size](${url}${titlePart})`}
            source={`![A dark square with its size](data:image/png;base64,…${titlePart})`}
        />
    );
}

export default {
    Image: () => (
        <Image
            width={300}
            height={150}
            hint="The theme limits an image to 35% of the width of the widget, so this image, which is 300 pixels wide, is scaled down."
        />
    ),
    "Small image": () => (
        <Image width={80} height={40} hint="An image that is narrower than 35% of the widget keeps its own size." />
    ),
    "Image with a title": () => (
        <Image
            width={300}
            height={150}
            title="Shown as a tooltip"
            hint="The text in quotes becomes the title of the image."
        />
    ),
    "Large image": () => (
        <Image
            width={1200}
            height={600}
            hint="A larger picture is scaled down to the same 35% of the width of the widget, and keeps its proportions."
        />
    )
};
