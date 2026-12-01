#!/usr/bin/env node

import { join } from "path";
import { findIssueKeys, findPreviousReleaseTag, parseReleaseTag } from "../src/jira-issues.ts";
import { Jira } from "../src/jira.ts";
import { resolvePackagePath } from "../src/monorepo.ts";
import { getPackageInfo } from "../src/package-info.ts";
import { exec } from "../src/shell.ts";

/**
 * Assigns the Jira version named after the release tag to the issues worked on
 * since the previous release of the package. An issue counts when its key is in
 * a commit that changed the CHANGELOG.md of the package or of a widget it wraps,
 * or in the title or branch name of that commit's pull request, since
 * user-facing changes come with a changelog entry. Like rui-create-jira-version,
 * it never blocks a release: a missing token or any failure is reported as
 * `skipped` with exit code 0. The issues found are listed even when skipped, so
 * they can be assigned by hand.
 */
async function main(): Promise<void> {
    const releaseTag = process.argv[2];
    const release = releaseTag ? parseReleaseTag(releaseTag) : undefined;

    if (!release) {
        throw new Error(
            "Usage: rui-assign-jira-issues <release-tag>\nExample: rui-assign-jira-issues combobox-web-v2.9.0"
        );
    }

    const projectKey = process.env.JIRA_PROJECT_KEY ?? "WC";
    const baseUrl = process.env.JIRA_BASE_URL ?? "https://mendix.atlassian.net";

    let previousTag: string | undefined;
    let issues: string[];
    try {
        const { stdout: tagList } = await exec(`git tag --list '${release.packageName}-v*'`, { stdio: "pipe" });
        previousTag = findPreviousReleaseTag(tagList.split("\n").filter(Boolean), releaseTag);
        if (!previousTag) {
            skip(`no release of ${release.packageName} before ${releaseTag}`);
            return;
        }

        const changelogs = await changelogPaths(`@mendix/${release.packageName}`);
        const commits = await changelogCommits(`${previousTag}..HEAD`, changelogs);
        const pullRequests = await Promise.all([...commits.keys()].map(pullRequestTexts));
        issues = findIssueKeys([...commits.values(), ...pullRequests.flat()], projectKey);
    } catch (error) {
        skip(errorMessage(error));
        return;
    }

    const apiToken = process.env.JIRA_API_TOKEN;
    if (!apiToken) {
        skip("JIRA_API_TOKEN not set", { previousTag, issues });
        return;
    }

    try {
        const jira = new Jira(projectKey, baseUrl, apiToken);
        await jira.initializeProjectData();
        const version = jira.findVersion(releaseTag);
        if (!version) {
            skip(`Jira version ${releaseTag} does not exist`, { previousTag, issues });
            return;
        }

        const assigned: string[] = [];
        const failed: Array<{ key: string; reason: string }> = [];
        for (const key of issues) {
            try {
                await jira.addFixVersionToIssue(version.id, key);
                assigned.push(key);
            } catch (error) {
                failed.push({ key, reason: errorMessage(error) });
            }
        }

        console.log(
            JSON.stringify({ status: "assigned", version: version.name, previousTag, issues, assigned, failed })
        );
    } catch (error) {
        skip(errorMessage(error), { previousTag, issues });
    }
}

async function changelogPaths(npmPackageName: string): Promise<string[]> {
    const path = await resolvePackagePath(npmPackageName);
    const info = await getPackageInfo(path);
    const wrapped = await Promise.all(info.mxpackage.dependencies.map(resolvePackagePath));
    return [path, ...wrapped].map(packagePath => join(packagePath, "CHANGELOG.md"));
}

/**
 * Returns the message of each commit that changed one of the paths, by commit
 * hash. Also reads the first-parent history, because a PR merged with a merge
 * commit often carries the issue key only in the merge commit's title.
 */
async function changelogCommits(range: string, paths: string[]): Promise<Map<string, string>> {
    const pathArgs = paths.map(path => `'${path}'`).join(" ");
    const commits = new Map<string, string>();
    for (const history of ["", "--first-parent"]) {
        const { stdout } = await exec(`git log ${history} --format=%H%x1f%B%x1e ${range} -- ${pathArgs}`, {
            stdio: "pipe"
        });
        for (const record of stdout.split("\x1e")) {
            const [hash, message] = record.trim().split("\x1f");
            if (hash) {
                commits.set(hash, message ?? "");
            }
        }
    }
    return commits;
}

/**
 * A PR merged by rebase or squash may carry the issue key only in its title or
 * branch name, which never reach git. Needs `gh` with a token (GH_TOKEN in CI);
 * without one, the lookup fails and only commit messages are used.
 */
async function pullRequestTexts(commitHash: string): Promise<string[]> {
    try {
        const { stdout } = await exec(
            `gh api "repos/{owner}/{repo}/commits/${commitHash}/pulls" --jq '.[] | .title, .head.ref'`,
            { stdio: "pipe" }
        );
        return stdout.split("\n").filter(Boolean);
    } catch {
        return [];
    }
}

function skip(reason: string, found?: { previousTag: string; issues: string[] }): void {
    console.log(JSON.stringify({ status: "skipped", reason, ...found }));
}

function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

main().catch(error => {
    console.error(errorMessage(error));
    process.exit(1);
});
