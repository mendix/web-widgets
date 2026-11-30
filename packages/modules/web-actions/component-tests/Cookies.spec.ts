import { afterEach, expect, test } from "vitest";
import { ReadCookie } from "../src/javascriptsource/webactions/actions/ReadCookie.js";
import { SetCookie } from "../src/javascriptsource/webactions/actions/SetCookie.js";

afterEach(() => {
    for (const name of document.cookie.split("; ").map(cookie => cookie.split("=")[0])) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }
});

test("a cookie set with SetCookie is stored by the browser and read back by ReadCookie", async () => {
    await SetCookie("Language", "en_US");
    await SetCookie("Language", "nl_NL");

    expect(document.cookie.split("; ").filter(cookie => cookie.startsWith("Language="))).toEqual(["Language=nl_NL"]);
    expect(await ReadCookie("Language")).toBe("nl_NL");
});

test("reads the cookie with exactly the given name", async () => {
    document.cookie = "UserLanguage=de_DE";
    document.cookie = "Language=nl_NL";
    document.cookie = "Lang=fr_FR";

    expect(await ReadCookie("Language")).toBe("nl_NL");
    expect(await ReadCookie("Lang")).toBe("fr_FR");
    expect(await ReadCookie("Theme")).toBe("");
});

// Bug: ReadCookie cuts the value at its first "=", which breaks base64 values such as tokens.
test.fails("reads back a value that contains '='", async () => {
    await SetCookie("Token", "dXNlcjE=");

    expect(await ReadCookie("Token")).toBe("dXNlcjE=");
});
