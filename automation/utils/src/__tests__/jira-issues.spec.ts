import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findIssueKeys, findPreviousReleaseTag, parseReleaseTag } from "../jira-issues.ts";

describe("parseReleaseTag", () => {
    it("reads the package name and version", () => {
        const release = parseReleaseTag("charts-web-v7.0.0");
        assert.equal(release?.packageName, "charts-web");
        assert.equal(release?.version.format(), "7.0.0");
    });

    it("rejects tags that are not release tags", () => {
        assert.equal(parseReleaseTag("charts-web-7.0.0"), undefined);
        assert.equal(parseReleaseTag("v7.0.0"), undefined);
    });
});

describe("findPreviousReleaseTag", () => {
    const tags = [
        "charts-web-v6.3.2",
        "charts-web-v6.10.0",
        "charts-web-v7.0.0",
        "area-chart-web-v6.20.0",
        "charts-web-v7.1.0"
    ];

    it("returns the highest version of the same package below the release", () => {
        assert.equal(findPreviousReleaseTag(tags, "charts-web-v7.1.0"), "charts-web-v7.0.0");
        assert.equal(findPreviousReleaseTag(tags, "charts-web-v7.0.0"), "charts-web-v6.10.0");
    });

    it("compares a hotfix of an older major with its own predecessor", () => {
        assert.equal(findPreviousReleaseTag(tags, "charts-web-v6.10.1"), "charts-web-v6.10.0");
    });

    it("ignores packages whose name ends with the released package's name", () => {
        assert.equal(findPreviousReleaseTag(tags, "chart-web-v7.0.0"), undefined);
    });

    it("returns nothing for a first release", () => {
        assert.equal(findPreviousReleaseTag(tags, "popup-menu-web-v1.0.0"), undefined);
    });
});

describe("findIssueKeys", () => {
    it("collects each key of the project once, in key order", () => {
        const messages = [
            "[WC-3671]: Update plotly.js to v4 (#2522)",
            "fix(shared-charts): correct axis title config shape (WC-3612)\n\nAlso relates to WC-3671.",
            "chore(@mendix/charts-web): update changelog"
        ];
        assert.deepEqual(findIssueKeys(messages, "WC"), ["WC-3612", "WC-3671"]);
    });

    it("finds keys in branch names", () => {
        assert.deepEqual(findIssueKeys(["fix/WC-3552_combobox-boolean-hide-placeholder"], "WC"), ["WC-3552"]);
    });

    it("ignores keys of other projects and longer prefixes", () => {
        assert.deepEqual(findIssueKeys(["[MOO-12] fix", "AWC-15 refactor", "WC-7 fix"], "WC"), ["WC-7"]);
    });
});
