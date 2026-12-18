import { useEffect, useState } from "react";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import type {
    HeightAspectRatioEnum,
    HeightUnitEnum,
    TypeEnum,
    VideoPlayerContainerProps,
    WidthUnitEnum
} from "../typings/VideoPlayerProps";

/** Stands for the clip the pages make in the browser, so a page doesn't wait for it to build its options. */
export const SAMPLE_CLIP = "sample-clip";
/** Stands for the poster image the pages draw in the browser. */
export const SAMPLE_POSTER = "sample-poster";

const CLIP_SECONDS = 2;
const MIME_TYPES = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];

function drawFrame(context: CanvasRenderingContext2D, seconds: number): void {
    context.fillStyle = "#252543";
    context.fillRect(0, 0, 320, 180);
    context.fillStyle = "#ffffff";
    context.fillRect(12 + (seconds % CLIP_SECONDS) * 130, 70, 40, 40);
    context.font = "20px sans-serif";
    context.fillText(`Sample clip ${seconds.toFixed(1)} s`, 12, 30);
}

async function recordClip(): Promise<string> {
    const type = typeof MediaRecorder === "undefined" ? undefined : MIME_TYPES.find(MediaRecorder.isTypeSupported);
    if (!type) {
        throw new Error("This browser cannot record the sample clip.");
    }
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 180;
    const context = canvas.getContext("2d")!;
    const recorder = new MediaRecorder(canvas.captureStream(30), { mimeType: type, videoBitsPerSecond: 400000 });
    const parts: Blob[] = [];
    recorder.ondataavailable = event => event.data.size && parts.push(event.data);
    const stopped = new Promise<void>(resolve => (recorder.onstop = () => resolve()));
    recorder.start();
    const started = performance.now();
    await new Promise<void>(resolve => {
        const timer = setInterval(() => {
            const seconds = (performance.now() - started) / 1000;
            drawFrame(context, Math.min(seconds, CLIP_SECONDS));
            if (seconds >= CLIP_SECONDS) {
                clearInterval(timer);
                resolve();
            }
        }, 33);
    });
    recorder.stop();
    await stopped;
    return URL.createObjectURL(new Blob(parts, { type }));
}

let clipRequest: Promise<string> | undefined;

export type Clip = { status: "making" } | { status: "ready"; url: string } | { status: "failed"; message: string };

/** A two second video made in the page on first use and kept for the life of the page, so the pages work offline. */
export function useSampleClip(): Clip {
    const [clip, setClip] = useState<Clip>({ status: "making" });
    useEffect(() => {
        let current = true;
        clipRequest ??= recordClip();
        clipRequest.then(
            url => current && setClip({ status: "ready", url }),
            (error: Error) => current && setClip({ status: "failed", message: error.message })
        );
        return () => {
            current = false;
        };
    }, []);
    return clip;
}

let posterImage: string | undefined;

/** A still image drawn in the page, for the poster. */
export function samplePoster(): string {
    if (!posterImage) {
        const canvas = document.createElement("canvas");
        canvas.width = 320;
        canvas.height = 180;
        const context = canvas.getContext("2d")!;
        context.fillStyle = "#d6d8e0";
        context.fillRect(0, 0, 320, 180);
        context.fillStyle = "#252543";
        context.beginPath();
        context.moveTo(130, 60);
        context.lineTo(130, 120);
        context.lineTo(190, 90);
        context.closePath();
        context.fill();
        context.font = "16px sans-serif";
        context.fillText("Poster image", 110, 150);
        posterImage = canvas.toDataURL("image/png");
    }
    return posterImage;
}

type Status = "available" | "loading" | "unavailable";

export interface PlayerOptions {
    type?: TypeEnum;
    url?: string;
    /** `loading` and `unavailable` give the address no value yet, as a text template that is still loading has. */
    urlStatus?: Status;
    poster?: string;
    title?: string;
    autoStart?: boolean;
    showControls?: boolean;
    muted?: boolean;
    loop?: boolean;
    widthUnit?: WidthUnitEnum;
    width?: number;
    heightUnit?: HeightUnitEnum;
    heightAspectRatio?: HeightAspectRatioEnum;
    height?: number;
    tabIndex?: number;
}

function text(value: string | undefined, status: Status = "available"): ReturnType<typeof dynamic.available<string>> {
    if (status === "loading") {
        return dynamic.loading<string>();
    }
    if (status === "unavailable") {
        return dynamic.unavailable<string>();
    }
    return dynamic.available(value ?? "");
}

/** The widget's props. Without options it is a 16:9 player at the full width, with controls and nothing else on. */
export function videoPlayerProps({
    type = "dynamic",
    url,
    urlStatus = "available",
    poster,
    title,
    autoStart = false,
    showControls = true,
    muted = false,
    loop = false,
    widthUnit = "percentage",
    width = 100,
    heightUnit = "aspectRatio",
    heightAspectRatio = "sixteenByNine",
    height = 500,
    tabIndex
}: PlayerOptions = {}): VideoPlayerContainerProps {
    const expression = type === "expression";
    return {
        name: "videoPlayer1",
        class: "",
        tabIndex,
        type,
        videoUrl: expression ? undefined : text(url, urlStatus),
        posterUrl: expression || !poster ? undefined : text(poster),
        urlExpression: expression ? text(url, urlStatus) : undefined,
        posterExpression: expression && poster ? text(poster) : undefined,
        iframeTitle: title ? text(title) : undefined,
        autoStart,
        showControls,
        muted,
        loop,
        widthUnit,
        width,
        heightUnit,
        heightAspectRatio,
        height
    };
}
