import { ReactElement, useState } from "react";
import { errorsIn, StudioPro } from "../../../gallery-web/cosmos/StudioPro";
import { Dailymotion } from "../../src/components/Dailymotion";
import { Vimeo } from "../../src/components/Vimeo";
import { Youtube } from "../../src/components/Youtube";
import type { HeightAspectRatioEnum, HeightUnitEnum, TypeEnum, WidthUnitEnum } from "../../typings/VideoPlayerProps";
import { HostedEmbed, Hint, Stage } from "../Demo";
import { PlayerOptions, useSampleClip } from "../useVideoPlayer";
import { videoPlayerPaneTitle, videoPlayerTabs } from "../videoPlayerPane";

interface Settings {
    type: TypeEnum;
    videoUrl: string;
    posterUrl: string;
    urlExpression: string;
    posterExpression: string;
    iframeTitle: string;
    autoStart: boolean;
    showControls: boolean;
    muted: boolean;
    loop: boolean;
    widthUnit: WidthUnitEnum;
    width: number;
    heightUnit: HeightUnitEnum;
    heightAspectRatio: HeightAspectRatioEnum;
    height: number;
}

function optionsOf(settings: Settings): PlayerOptions {
    const expression = settings.type === "expression";
    return {
        type: settings.type,
        url: expression ? settings.urlExpression : settings.videoUrl,
        poster: (expression ? settings.posterExpression : settings.posterUrl) || undefined,
        title: settings.iframeTitle || undefined,
        autoStart: settings.autoStart,
        showControls: settings.showControls,
        muted: settings.muted,
        loop: settings.loop,
        widthUnit: settings.widthUnit,
        width: settings.width,
        heightUnit: settings.heightUnit,
        heightAspectRatio: settings.heightAspectRatio,
        height: settings.height
    };
}

const hosted = (url?: string): boolean =>
    !!url && (Youtube.canPlay(url) || Vimeo.canPlay(url) || Dailymotion.canPlay(url));

function Playground({ clipUrl }: { clipUrl: string }): ReactElement {
    // What the pane shows, and what the widget runs with: Studio Pro doesn't run an app that has errors.
    const [settings, setSettings] = useState<Settings>({
        type: "dynamic",
        videoUrl: clipUrl,
        posterUrl: "",
        urlExpression: "",
        posterExpression: "",
        iframeTitle: "Sample clip",
        autoStart: false,
        showControls: true,
        muted: false,
        loop: false,
        widthUnit: "percentage",
        width: 100,
        heightUnit: "aspectRatio",
        heightAspectRatio: "sixteenByNine",
        height: 500
    });
    const [applied, setApplied] = useState(settings);
    const tabs = videoPlayerTabs({ ...settings }, (key, value) => {
        const next = { ...settings, [key]: value } as Settings;
        setSettings(next);
        if (errorsIn(videoPlayerTabs({ ...next })).length === 0) {
            setApplied(next);
        }
    });
    const options = optionsOf(applied);
    return (
        <StudioPro title={videoPlayerPaneTitle} tabs={tabs} defaultOpen>
            {/* Simple properties are fixed for the life of a widget, so a change in the pane remounts it, like a redeploy. */}
            {hosted(options.url) ? (
                <HostedEmbed
                    key={JSON.stringify(options)}
                    options={options}
                    hint="You typed the address of a hosted video, so the widget renders an iframe for it."
                />
            ) : (
                <Stage
                    key={JSON.stringify(options)}
                    stageHeight={applied.heightUnit === "percentageOfParent" ? 360 : undefined}
                    options={options}
                    hint={
                        <>
                            <strong>What the Video player is for.</strong> It shows a video from an address: an MP4
                            file, or a video from YouTube, Vimeo or Dailymotion. A Mendix developer gives the address as
                            a text or an expression, can add a poster image, and chooses whether the video shows
                            controls, starts by itself, is muted or loops. The size comes from a width and either an
                            aspect ratio or a height. The video here is a two second clip made in your browser, so the
                            page works without a network.
                        </>
                    }
                />
            )}
        </StudioPro>
    );
}

export default function Overview(): ReactElement {
    const clip = useSampleClip();
    if (clip.status === "ready") {
        return <Playground clipUrl={clip.url} />;
    }
    return <Hint>{clip.status === "failed" ? clip.message : "Making the sample clip in your browser…"}</Hint>;
}
