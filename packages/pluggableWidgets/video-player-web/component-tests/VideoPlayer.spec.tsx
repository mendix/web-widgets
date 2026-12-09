import { beforeAll, describe, expect, onTestFinished, test } from "vitest";
import { page } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { expectAccessible } from "@mendix/component-tests/a11y";
import { stubRequests } from "@mendix/component-tests/network";
import { dynamic } from "@mendix/widget-plugin-test-utils";
import VideoPlayer from "../src/VideoPlayer";
import type { VideoPlayerContainerProps } from "../typings/VideoPlayerProps";

const PLAYER_WIDTH = 640;
const VIDEO_URL = "https://cdn.example.com/media/product-tour.mp4";
const POSTER_URL = "https://cdn.example.com/media/product-tour.png";
const EMBED_HOSTS = /^https:\/\/(www\.youtube\.com|player\.vimeo\.com|www\.dailymotion\.com)\//;

type Options = Pick<VideoPlayerContainerProps, "autoStart" | "muted" | "loop" | "showControls">;

// Every option changes between these sets and no two options change together, so a dropped or swapped option shows.
const OPTION_SETS: Options[] = [
    { autoStart: true, muted: false, loop: true, showControls: false },
    { autoStart: false, muted: true, loop: false, showControls: true },
    { autoStart: true, muted: true, loop: false, showControls: false }
];

function playerProps(url: string, patch: Partial<VideoPlayerContainerProps> = {}): VideoPlayerContainerProps {
    return {
        name: "videoPlayer1",
        class: "",
        type: "dynamic",
        videoUrl: dynamic.available(url),
        iframeTitle: dynamic.available("Product tour"),
        autoStart: false,
        showControls: true,
        muted: false,
        loop: false,
        widthUnit: "percentage",
        width: 100,
        heightUnit: "aspectRatio",
        heightAspectRatio: "sixteenByNine",
        height: 500,
        ...patch
    };
}

function renderPlayer(props: VideoPlayerContainerProps, hostHeight?: number): Promise<RenderResult> {
    return render(
        <div id="player-host" style={{ width: PLAYER_WIDTH, height: hostHeight }}>
            <VideoPlayer {...props} />
        </div>
    );
}

// The stubbed embed page reports the URL it was loaded with, so the test sees the request the browser made.
// Any other remote request gets a 404, so a wrong embed URL fails here instead of reaching the network.
async function stubEmbedPages(): Promise<string[]> {
    const loaded: string[] = [];
    const listener = (event: MessageEvent): void => {
        if (typeof event.data?.embedded === "string") {
            loaded.push(event.data.embedded);
        }
    };
    window.addEventListener("message", listener);
    onTestFinished(() => window.removeEventListener("message", listener));
    await stubRequests(/^https?:\/\/(?!localhost[:/])/, { status: 404 });
    await stubRequests(EMBED_HOSTS, {
        contentType: "text/html",
        body: "<script>parent.postMessage({ embedded: location.href }, '*')</script>"
    });
    return loaded;
}

async function embeddedUrl(loaded: string[], count = 1): Promise<URL> {
    await expect.poll(() => loaded.length, { message: "the embedded player loads" }).toBe(count);
    return new URL(loaded[count - 1]);
}

// The providers document 1/0 for their flags; Dailymotion also takes true/false.
function flag(url: URL, name: string): boolean | undefined {
    const value = url.searchParams.get(name);
    return value === "1" || value === "true" ? true : value === "0" || value === "false" ? false : undefined;
}

function iframeRect(screen: RenderResult): DOMRect {
    return screen.container.querySelector("iframe")!.getBoundingClientRect();
}

interface Provider {
    link: string;
    embed: string;
    flags: (options: Options) => Record<string, boolean>;
}

const youtubeFlags = (o: Options): Record<string, boolean> => ({
    autoplay: o.autoStart,
    mute: o.muted,
    loop: o.loop,
    controls: o.showControls
});

// Embed URLs and parameters from each provider's player documentation; the XML lists which options apply where.
const providers: Record<string, Provider> = {
    "a YouTube link": {
        link: "https://www.youtube.com/watch?v=M7lc1UVf-VE",
        embed: "https://www.youtube.com/embed/M7lc1UVf-VE",
        flags: youtubeFlags
    },
    "a YouTube short link": {
        link: "https://youtu.be/M7lc1UVf-VE",
        embed: "https://www.youtube.com/embed/M7lc1UVf-VE",
        flags: youtubeFlags
    },
    "a Vimeo link": {
        link: "https://vimeo.com/76979871",
        embed: "https://player.vimeo.com/video/76979871",
        flags: o => ({ autoplay: o.autoStart, muted: o.muted, loop: o.loop })
    },
    "a Dailymotion link": {
        link: "https://www.dailymotion.com/video/x8abcde",
        embed: "https://www.dailymotion.com/embed/video/x8abcde",
        flags: o => ({ autoplay: o.autoStart, mute: o.muted, controls: o.showControls })
    }
};

async function webmBase64(): Promise<string> {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 180;
    const context = canvas.getContext("2d")!;
    const recorder = new MediaRecorder(canvas.captureStream(30), { mimeType: "video/webm;codecs=vp8" });
    const chunks: Blob[] = [];
    recorder.ondataavailable = event => chunks.push(event.data);
    let frame = 0;
    const draw = setInterval(() => {
        context.fillStyle = `hsl(${frame++ * 12}, 80%, 50%)`;
        context.fillRect(0, 0, canvas.width, canvas.height);
    }, 33);
    const stopped = new Promise(resolve => (recorder.onstop = resolve));
    recorder.start();
    await new Promise(resolve => setTimeout(resolve, 1000));
    recorder.stop();
    await stopped;
    clearInterval(draw);
    const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
    return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(""));
}

function posterBase64(): string {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 180;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#246";
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png").split(",")[1];
}

function video(screen: RenderResult): HTMLVideoElement {
    return screen.container.querySelector("video")!;
}

describe("VideoPlayer", () => {
    let clip: string;

    beforeAll(async () => {
        clip = await webmBase64();
    });

    // Headless Chromium has no H.264, so the .mp4 link serves a WebM clip.
    async function stubVideo(): Promise<void> {
        await stubRequests(/product-tour\.mp4/, { contentType: "video/mp4", base64: clip });
    }

    describe.each(Object.entries(providers))("with %s", (_, { link, embed, flags }) => {
        test("loads the provider's player with the chosen options", async () => {
            const loaded = await stubEmbedPages();

            for (const [i, options] of OPTION_SETS.entries()) {
                const screen = await renderPlayer(playerProps(link, options));

                const url = await embeddedUrl(loaded, i + 1);
                expect(url.origin + url.pathname).toBe(embed);
                const expected = flags(options);
                expect(Object.fromEntries(Object.keys(expected).map(name => [name, flag(url, name)]))).toEqual(
                    expected
                );
                await screen.unmount();
            }
        });
    });

    // Known bug: YouTube loops a single embedded video only when `playlist` is set to its id
    // (https://developers.google.com/youtube/player_parameters#loop); the widget sends loop=1 alone.
    test.fails("loops a YouTube video", async () => {
        const loaded = await stubEmbedPages();
        await renderPlayer(playerProps("https://www.youtube.com/watch?v=M7lc1UVf-VE", { loop: true }));

        const url = await embeddedUrl(loaded);
        expect(flag(url, "loop")).toBe(true);
        expect(url.searchParams.get("playlist")).toBe("M7lc1UVf-VE");
    });

    test.each<[string, Partial<VideoPlayerContainerProps>, (hostWidth: number) => [width: number, height: number]]>([
        ["16:9", { heightAspectRatio: "sixteenByNine" }, w => [w, (w * 9) / 16]],
        ["4:3", { heightAspectRatio: "fourByThree" }, w => [w, (w * 3) / 4]],
        ["3:2", { heightAspectRatio: "threeByTwo" }, w => [w, (w * 2) / 3]],
        ["21:9", { heightAspectRatio: "TwentyOneByNine" }, w => [w, (w * 9) / 21]],
        ["1:1", { heightAspectRatio: "oneByOne" }, w => [w, w]],
        ["16:9 at 400px wide", { widthUnit: "pixels", width: 400 }, () => [400, 225]],
        ["half of its width", { heightUnit: "percentageOfWidth", height: 50 }, w => [w, w / 2]],
        ["half of its 50% width", { width: 50, heightUnit: "percentageOfWidth", height: 50 }, w => [w / 2, w / 4]],
        ["300px high", { heightUnit: "pixels", height: 300 }, w => [w, 300]],
        ["half of its parent's 400px height", { heightUnit: "percentageOfParent", height: 50 }, w => [w, 200]]
    ])("sizes the player to %s and follows its container", async (_, patch, expectedSize) => {
        await stubEmbedPages();
        const screen = await renderPlayer(playerProps("https://vimeo.com/76979871", patch), 400);

        for (const hostWidth of [PLAYER_WIDTH, 480]) {
            document.getElementById("player-host")!.style.width = `${hostWidth}px`;
            const [width, height] = expectedSize(hostWidth);

            await expect.poll(() => iframeRect(screen).width).toBeCloseTo(width, 0);
            expect(iframeRect(screen).height).toBeCloseTo(height, 0);
        }
    });

    describe("with a video file", () => {
        test("plays it right away, muted and looping, filling the player", async () => {
            await stubVideo();
            const screen = await renderPlayer(
                playerProps(VIDEO_URL, { autoStart: true, muted: true, loop: true, showControls: true })
            );
            const player = video(screen);
            const times: number[] = [];
            player.addEventListener("timeupdate", () => times.push(player.currentTime));

            await expect.poll(() => player.currentTime).toBeGreaterThan(0);
            expect(player.paused).toBe(false);
            expect(player.muted).toBe(true);
            expect(player.controls).toBe(true);
            expect([player.videoWidth, player.videoHeight]).toEqual([320, 180]);
            const rect = player.getBoundingClientRect();
            expect(rect.width).toBeCloseTo(PLAYER_WIDTH, 0);
            expect(rect.height).toBeCloseTo((PLAYER_WIDTH * 9) / 16, 0);

            await expect
                .poll(() => times.some((time, i) => i > 0 && time < times[i - 1]), { timeout: 5000 })
                .toBe(true);
            expect(player.ended).toBe(false);
        });

        test("loads the poster and waits until the user starts the video", async () => {
            await stubVideo();
            await stubRequests(/product-tour\.png/, { contentType: "image/png", base64: posterBase64() });
            // Muted, so Chromium's autoplay policy wouldn't hide a video that starts by itself.
            const screen = await renderPlayer(
                playerProps(VIDEO_URL, { posterUrl: dynamic.available(POSTER_URL), muted: true })
            );
            const player = video(screen);

            await expect.poll(() => player.readyState).toBeGreaterThanOrEqual(HTMLMediaElement.HAVE_METADATA);
            await expect
                .poll(() => performance.getEntriesByType("resource").some(entry => entry.name === POSTER_URL))
                .toBe(true);
            expect(player.paused).toBe(true);
            expect(player.currentTime).toBe(0);

            await page.elementLocator(player).click();

            await expect.poll(() => player.currentTime).toBeGreaterThan(0);
            await expect.poll(() => player.ended, { timeout: 5000 }).toBe(true);
        });

        test("shows an error instead of the player when the video can't be loaded", async () => {
            await stubRequests(/product-tour\.mp4/, { status: 404, contentType: "text/plain", body: "Not found" });
            const screen = await renderPlayer(playerProps(VIDEO_URL));

            await expect.element(screen.getByText("The video failed to load :(")).toBeVisible();
            expect(video(screen).controls).toBe(false);
        });
    });

    test.each([
        ["an embedded player", "https://www.youtube.com/watch?v=M7lc1UVf-VE", "iframe"],
        ["a video file", VIDEO_URL, "video"]
    ])("has no accessibility violations with %s", async (_, url, selector) => {
        await stubEmbedPages();
        await stubVideo();
        const screen = await renderPlayer(playerProps(url));
        await expect.element(screen.container.querySelector<HTMLElement>(selector)!).toBeVisible();

        await expectAccessible(screen.container.querySelector(".widget-video-player")!);
    });
});
