---
name: video-player
description: How to configure the Video Player widget (com.mendix.widget.web.videoplayer.VideoPlayer). Use when adding or changing a video, embedded video, video player, or a YouTube, Vimeo, Dailymotion or MP4 video on a page.
---

# Video Player

Plays a video from a URL. It detects YouTube, Vimeo and Dailymotion links and embeds their player; any other URL plays as an HTML5 video (MP4).

## When to use

- Use Video Player to show a tutorial, product video or recorded session from a URL.
- Do not use Video Player for images or documents. Use the Image widget or Document Viewer for those.
- Avoid playing videos stored in Mendix file documents: the runtime is not a media server, and Safari can't play them. Prefer a hosted URL.

## Choosing how the URL is given

Decide `type` first.

| The user wants...                                | `type`       | Then set                                     |
| ------------------------------------------------ | ------------ | -------------------------------------------- |
| A fixed URL, or a URL from an attribute (text)   | `dynamic`    | `videoUrl`, optional `posterUrl`             |
| A URL computed by logic (if/else, concatenation) | `expression` | `urlExpression`, optional `posterExpression` |

## Recipes

### Fixed YouTube video

- `type` = `dynamic`
- `videoUrl` = the link, for example `https://www.youtube.com/watch?v=<id>`
- `iframeTitle` = what the video is about

### Video URL from an attribute

- Place the widget in a data view.
- `type` = `dynamic`, `videoUrl` = text template with the URL attribute as parameter `{1}`.

### URL chosen by an expression

- `type` = `expression`
- `urlExpression` = a String expression, for example `if $currentObject/UseIntro then 'https://vimeo.com/123' else $currentObject/VideoUrl`

### Background or banner video

- `autoStart` = `true`, `muted` = `true`, `loop` = `true`, `showControls` = `false`
- Use an MP4 or Vimeo URL. YouTube loops only with a playlist parameter, which the widget doesn't add, so a YouTube video plays once.

### Fixed height instead of 16:9

- `heightUnit` = `pixels`, `height` = the height in pixels.

## Rules

- `type` = `dynamic`: `videoUrl` is required; `urlExpression` and `posterExpression` are ignored.
- `type` = `expression`: `urlExpression` is required and returns a String; `videoUrl` and `posterUrl` are ignored. Quote literal URLs (`'https://...'`).
- Outside a data view, only a fixed URL works.
- `posterUrl` and `posterExpression` apply only to MP4 (HTML5) videos, not to YouTube, Vimeo or Dailymotion.
- `showControls` has no effect on Vimeo. `loop` has no effect on Dailymotion.
- `heightAspectRatio` applies only when `heightUnit` = `aspectRatio` (default). `height` applies to all other height units.
- Set `iframeTitle` for accessibility; it becomes the title of the embedded player.
- Strict CSP blocks the video unless the video domain is allowed in the CSP headers.
