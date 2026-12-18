import { HostedEmbed } from "../../Demo";

const WATCH = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

export default {
    "YouTube, page address": () => (
        <HostedEmbed
            options={{ url: WATCH, title: "Product tour" }}
            hint="A YouTube page address becomes the embed address, with the options in it. The title goes on the iframe."
        />
    ),
    "YouTube, short address": () => (
        <HostedEmbed
            options={{ url: "https://youtu.be/dQw4w9WgXcQ" }}
            hint="A youtu.be address becomes the same embed address."
        />
    ),
    "YouTube, with the options on": () => (
        <HostedEmbed
            options={{ url: WATCH, autoStart: true, muted: true, loop: true, showControls: false }}
            hint="Auto start, Muted and Loop on and Show controls off: the widget puts them in the address as autoplay=1, mute=1, loop=1 and controls=0."
        />
    ),
    Vimeo: () => (
        <HostedEmbed
            options={{ url: "https://vimeo.com/76979871", title: "Product tour" }}
            hint="A Vimeo page address becomes the player address. It carries autoplay, muted and loop but no controls setting, so Show controls does nothing for Vimeo."
        />
    ),
    Dailymotion: () => (
        <HostedEmbed
            options={{ url: "https://www.dailymotion.com/video/x7tgad0" }}
            hint="A Dailymotion address becomes the embed address, with autoplay, mute and controls in it and no loop setting."
        />
    )
};
