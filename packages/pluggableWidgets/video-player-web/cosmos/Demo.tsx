import { ReactElement, ReactNode, RefObject, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
    PlayerOptions,
    SAMPLE_CLIP,
    SAMPLE_POSTER,
    samplePoster,
    useSampleClip,
    videoPlayerProps
} from "./useVideoPlayer";
import VideoPlayer from "../src/VideoPlayer";

export function Hint({ children }: { children: ReactNode }): ReactElement {
    return <p className="proto-idea">{children}</p>;
}

interface Readout {
    playing: boolean;
    paused: boolean;
    ended: boolean;
    time: string;
    duration: string;
    muted: boolean;
    loop: boolean;
    controls: boolean;
    autoplay: boolean;
    preload: string;
    poster: boolean;
    size: string;
    failed: boolean;
}

function read(host: HTMLElement): Readout | undefined {
    const video = host.querySelector("video");
    if (!video) {
        return undefined;
    }
    const box = host.querySelector(".widget-video-player")?.getBoundingClientRect();
    return {
        playing: !video.paused && !video.ended,
        paused: video.paused,
        ended: video.ended,
        time: video.currentTime.toFixed(1),
        duration: Number.isFinite(video.duration) ? video.duration.toFixed(1) : "unknown",
        muted: video.muted,
        loop: video.loop,
        controls: video.controls,
        autoplay: video.autoplay,
        preload: video.preload,
        poster: !!video.getAttribute("poster"),
        size: box ? `${Math.round(box.width)} × ${Math.round(box.height)} px` : "",
        failed: !!host.querySelector(".video-error-label-html5.hasError")
    };
}

const yes = (value: boolean): string => (value ? "yes" : "no");

/** What the page says about the video right now, read from the video element and the widget's own box. */
export function VideoReadout({ hostRef }: { hostRef: RefObject<HTMLDivElement | null> }): ReactElement {
    const [state, setState] = useState<Readout>();
    useEffect(() => {
        const host = hostRef.current;
        if (!host) {
            return;
        }
        const update = (): void => setState(read(host));
        update();
        const timer = setInterval(update, 250);
        return () => clearInterval(timer);
    }, [hostRef]);
    return (
        <dl className="video-readout" aria-live="off">
            <dt>Video</dt>
            <dd>{state ? (state.playing ? "playing" : state.ended ? "ended" : "paused") : "no video element"}</dd>
            <dt>Time</dt>
            <dd>{state ? `${state.time} s of ${state.duration} s` : ""}</dd>
            <dt>Muted, loop</dt>
            <dd>{state ? `${yes(state.muted)}, ${yes(state.loop)}` : ""}</dd>
            <dt>Controls, auto start</dt>
            <dd>{state ? `${yes(state.controls)}, ${yes(state.autoplay)}` : ""}</dd>
            <dt>Poster, preload</dt>
            <dd>{state ? `${yes(state.poster)}, ${state.preload}` : ""}</dd>
            <dt>Size</dt>
            <dd>{state?.size}</dd>
            <dt>Failed to load</dt>
            <dd>{state ? yes(state.failed) : ""}</dd>
        </dl>
    );
}

/**
 * The real widget in a box of a known size. The address `SAMPLE_CLIP` and the poster `SAMPLE_POSTER` stand for the
 * clip and the image the page makes in the browser, so no page needs the network.
 */
export function Stage({
    options,
    hint,
    readout = true,
    stageWidth = 640,
    stageHeight,
    children
}: {
    options: PlayerOptions;
    hint?: ReactNode;
    readout?: boolean;
    stageWidth?: number;
    stageHeight?: number;
    children?: ReactNode;
}): ReactElement {
    const clip = useSampleClip();
    const hostRef = useRef<HTMLDivElement>(null);
    const needsClip = options.url === SAMPLE_CLIP;
    const ready = !needsClip || clip.status === "ready";
    const optionsText = JSON.stringify(options);
    const clipUrl = clip.status === "ready" ? clip.url : "";
    const props = useMemo(() => {
        const plain = JSON.parse(optionsText) as PlayerOptions;
        return videoPlayerProps({
            ...plain,
            url: plain.url === SAMPLE_CLIP ? clipUrl : plain.url,
            poster: plain.poster === SAMPLE_POSTER ? samplePoster() : plain.poster
        });
    }, [optionsText, clipUrl]);
    return (
        <div className="video-demo">
            {hint && <Hint>{hint}</Hint>}
            {clip.status === "failed" && needsClip && <Hint>{clip.message}</Hint>}
            {!ready && clip.status === "making" && <Hint>Making the sample clip in your browser…</Hint>}
            <div className="video-stage" ref={hostRef} style={{ width: stageWidth, height: stageHeight }}>
                {ready && <VideoPlayer {...props} />}
            </div>
            {children}
            {readout && <VideoReadout hostRef={hostRef} />}
        </div>
    );
}

interface Embed {
    address: string;
    title: string;
    allow: string;
    fullscreen: boolean;
    box: string;
}

/**
 * The widget renders hosted videos (YouTube, Vimeo, Dailymotion) as an iframe. The widget is rendered here into an
 * element that is never added to the page, so its iframe never loads and the page needs no network.
 */
export function useEmbed(options: PlayerOptions): Embed | "none" | undefined {
    const [embed, setEmbed] = useState<Embed | "none">();
    const text = JSON.stringify(options);
    useEffect(() => {
        const timer = setTimeout(() => {
            const container = document.createElement("div");
            const root = createRoot(container);
            // eslint-disable-next-line @eslint-react/dom-no-flush-sync -- the iframe is read right after the render
            flushSync(() => root.render(<VideoPlayer {...videoPlayerProps(JSON.parse(text) as PlayerOptions)} />));
            const frame = container.querySelector("iframe");
            const box = container.querySelector<HTMLElement>(".size-box");
            setEmbed(
                frame
                    ? {
                          address: frame.getAttribute("src") ?? "",
                          title: frame.getAttribute("title") ?? "",
                          allow: frame.getAttribute("allow") ?? "",
                          fullscreen: frame.hasAttribute("allowfullscreen"),
                          box: `width ${box?.style.width ?? ""}, padding-top ${box?.style.paddingTop ?? ""}`
                      }
                    : "none"
            );
            root.unmount();
        }, 0);
        return () => clearTimeout(timer);
    }, [text]);
    return embed;
}

/** What the widget renders for a hosted video, and a plain note that the video itself is not loaded here. */
export function HostedEmbed({ options, hint }: { options: PlayerOptions; hint?: ReactNode }): ReactElement {
    const embed = useEmbed(options);
    const query =
        embed && embed !== "none" && embed.address.includes("?")
            ? Array.from(new URL(embed.address).searchParams.entries())
            : [];
    return (
        <div className="video-demo">
            {hint && <Hint>{hint}</Hint>}
            <div className="video-hosted">
                <p className="video-hosted-note">
                    <strong>The video itself is not loaded here.</strong> The widget renders an iframe for the hosted
                    service; this page reads it from the widget without adding it to the page.
                </p>
                {embed === "none" && <p>The widget renders no iframe for this address.</p>}
                {embed && embed !== "none" && (
                    <dl className="video-readout">
                        <dt>Iframe address</dt>
                        <dd className="video-address">{embed.address}</dd>
                        {query.map(([name, value]) => (
                            <FragmentRow key={name} name={`  ${name}`} value={value} />
                        ))}
                        <dt>Iframe title</dt>
                        <dd>{embed.title || "(none)"}</dd>
                        <dt>Allowed features</dt>
                        <dd>{embed.allow}</dd>
                        <dt>Full screen</dt>
                        <dd>{yes(embed.fullscreen)}</dd>
                        <dt>Size</dt>
                        <dd>{embed.box}</dd>
                    </dl>
                )}
            </div>
        </div>
    );
}

function FragmentRow({ name, value }: { name: string; value: string }): ReactElement {
    return (
        <>
            <dt>{name}</dt>
            <dd>{value}</dd>
        </>
    );
}
