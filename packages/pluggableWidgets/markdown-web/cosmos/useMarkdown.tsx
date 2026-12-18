import { EditableValueBuilder } from "@mendix/widget-plugin-test-utils";
import type { MarkdownContainerProps } from "../typings/MarkdownProps";

export type ValueStatus = "available" | "loading" | "unavailable";

/** The widget's props for a string attribute that holds `text`, or one that is still loading or not available. */
export function markdownProps(text: string | undefined, status: ValueStatus = "available"): MarkdownContainerProps {
    const builder = new EditableValueBuilder<string>().withValue(text);
    const stringAttribute =
        status === "loading"
            ? builder.isLoading().build()
            : status === "unavailable"
              ? builder.isUnavailable().build()
              : builder.build();
    return { name: "markdown1", id: "markdown1", stringAttribute };
}

/** A small solid-color PNG as a data URL, so the image pages work offline. Call it while rendering, not at load. */
export function pngDataUrl(width: number, height: number, color = "#252543"): string {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.fillStyle = color;
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#ffffff";
    context.font = `${Math.round(height / 5)}px sans-serif`;
    context.textBaseline = "middle";
    context.fillText(`${width} × ${height}`, Math.round(width / 12), Math.round(height / 2));
    return canvas.toDataURL("image/png");
}
