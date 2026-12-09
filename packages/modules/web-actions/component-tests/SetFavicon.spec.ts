import { beforeEach, expect, onTestFinished, test } from "vitest";
import { stubRequests } from "@mendix/component-tests/network";
import { SetFavicon } from "../src/javascriptsource/webactions/actions/SetFavicon.js";

const ICON_16 = "https://cdn.example.com/brand/icon-16.png";
const ICON_32 = "https://cdn.example.com/brand/icon-32.png";
const APPLE_TOUCH_ICON = "https://cdn.example.com/brand/apple-touch-icon.png";
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// The links of a Mendix app's index.html.
const APP_ICONS = `
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?637512" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?637512" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png?637512" />
`;

beforeEach(async () => {
    await stubRequests(/cdn\.example\.com/, { contentType: "image/png", base64: PNG });
    const before = new Set(document.head.querySelectorAll("link"));
    onTestFinished(() => document.head.querySelectorAll("link").forEach(link => before.has(link) || link.remove()));
});

/** Where the matching links point, without the query string the action adds to bypass the cache. */
function iconUrls(selector: string): string[] {
    return [...document.head.querySelectorAll<HTMLLinkElement>(selector)].map(link => {
        const url = new URL(link.href);
        return url.origin + url.pathname;
    });
}

test("replaces the app's icons with the given URLs", async () => {
    document.head.insertAdjacentHTML("beforeend", APP_ICONS);

    await SetFavicon(ICON_16, ICON_32, APPLE_TOUCH_ICON);

    expect(iconUrls('link[rel="icon"][sizes="16x16"]')).toEqual([ICON_16]);
    expect(iconUrls('link[rel="icon"][sizes="32x32"]')).toEqual([ICON_32]);
    expect(iconUrls('link[rel="apple-touch-icon"]')).toEqual([APPLE_TOUCH_ICON]);
});

test("adds the icons when the page has none", async () => {
    await SetFavicon(ICON_16, ICON_32, APPLE_TOUCH_ICON);

    expect(iconUrls('link[rel="icon"][sizes="16x16"]')).toEqual([ICON_16]);
    expect(iconUrls('link[rel="icon"][sizes="32x32"]')).toEqual([ICON_32]);
});

// Bug: without an apple-touch-icon link on the page, the action adds the Apple touch icon as a plain, unsized icon.
test.fails("adds the Apple touch icon as an apple-touch-icon link when the page has none", async () => {
    await SetFavicon(ICON_16, ICON_32, APPLE_TOUCH_ICON);

    expect(iconUrls('link[rel="apple-touch-icon"]')).toEqual([APPLE_TOUCH_ICON]);
    expect(iconUrls('link[rel="icon"]:not([sizes])')).not.toContain(APPLE_TOUCH_ICON);
});

// Bug: the new link takes the old link's query string, so a URL such as a Mendix image's /file?guid=… loses its guid.
test.fails("keeps the query string of the given URL", async () => {
    document.head.insertAdjacentHTML("beforeend", APP_ICONS);

    await SetFavicon(`${ICON_16}?guid=42`, `${ICON_32}?guid=43`, `${APPLE_TOUCH_ICON}?guid=44`);

    const link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"][sizes="16x16"]')!;
    expect(new URL(link.href).searchParams.get("guid")).toBe("42");
});
