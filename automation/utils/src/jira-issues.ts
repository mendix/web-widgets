import { Version, versionRegex } from "./version.ts";

/**
 * Splits a release tag such as `charts-web-v7.0.0` into the package name without
 * the `@mendix/` scope and its version.
 */
export function parseReleaseTag(tag: string): { packageName: string; version: Version } | undefined {
    const match = /^(?<packageName>[a-z0-9-]+)-v(?<version>\d+\.\d+\.\d+)$/.exec(tag);
    if (!match?.groups || !versionRegex.test(match.groups.version)) {
        return undefined;
    }
    return { packageName: match.groups.packageName, version: Version.fromString(match.groups.version) };
}

/**
 * Picks the release of the same package that directly precedes `releaseTag`, by
 * version rather than by date, so a hotfix of an older major is compared with
 * its own predecessor.
 */
export function findPreviousReleaseTag(tags: string[], releaseTag: string): string | undefined {
    const release = parseReleaseTag(releaseTag);
    if (!release) {
        return undefined;
    }

    let previous: { tag: string; version: Version } | undefined;
    for (const tag of tags) {
        const candidate = parseReleaseTag(tag);
        if (!candidate || candidate.packageName !== release.packageName) {
            continue;
        }
        if (!release.version.isGreaterThan(candidate.version)) {
            continue;
        }
        if (!previous || candidate.version.isGreaterThan(previous.version)) {
            previous = { tag, version: candidate.version };
        }
    }
    return previous?.tag;
}

export function findIssueKeys(commitMessages: string[], projectKey: string): string[] {
    const pattern = new RegExp(`\\b${projectKey}-\\d+\\b`, "g");
    const keys = new Set<string>();
    for (const message of commitMessages) {
        for (const key of message.match(pattern) ?? []) {
            keys.add(key);
        }
    }
    return [...keys].sort((a, b) => Number(a.split("-")[1]) - Number(b.split("-")[1]));
}
