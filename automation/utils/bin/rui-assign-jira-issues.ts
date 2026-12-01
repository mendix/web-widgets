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
 * since user-facing changes come with a changelog entry. Like
 * rui-create-jira-version, it never blocks a release: a missing token or any
 * failure is reported as `skipped` with exit code 0.
 */
async function main(): Promise<void> {
    const releaseTag = process.argv[2];
    const release = releaseTag ? parseReleaseTag(releaseTag) : undefined;

    if (!release) {
        throw new Error(
            "Usage: rui-assign-jira-issues <release-tag>\nExample: rui-assign-jira-issues combobox-web-v2.9.0"
        );
    }

    const apiToken = process.env.JIRA_API_TOKEN;
    if (!apiToken) {
        skip("JIRA_API_TOKEN not set");
        return;
    }

    const projectKey = process.env.JIRA_PROJECT_KEY ?? "WC";
    const baseUrl = process.env.JIRA_BASE_URL ?? "https://mendix.atlassian.net";

    try {
        const { stdout: tagList } = await exec(`git tag --list '${release.packageName}-v*'`, { stdio: "pipe" });
        const previousTag = findPreviousReleaseTag(tagList.split("\n").filter(Boolean), releaseTag);
        if (!previousTag) {
            skip(`no release of ${release.packageName} before ${releaseTag}`);
            return;
        }

        const changelogs = await changelogPaths(`@mendix/${release.packageName}`);
        const issueKeys = findIssueKeys(await commitMessages(`${previousTag}..HEAD`, changelogs), projectKey);

        const jira = new Jira(projectKey, baseUrl, apiToken);
        await jira.initializeProjectData();
        const version = jira.findVersion(releaseTag);
        if (!version) {
            skip(`Jira version ${releaseTag} does not exist`);
            return;
        }

        const assigned: string[] = [];
        const failed: Array<{ key: string; reason: string }> = [];
        for (const key of issueKeys) {
            try {
                await jira.addFixVersionToIssue(version.id, key);
                assigned.push(key);
            } catch (error) {
                failed.push({ key, reason: errorMessage(error) });
            }
        }

        console.log(JSON.stringify({ status: "assigned", version: version.name, previousTag, assigned, failed }));
    } catch (error) {
        skip(errorMessage(error));
    }
}

async function changelogPaths(npmPackageName: string): Promise<string[]> {
    const path = await resolvePackagePath(npmPackageName);
    const info = await getPackageInfo(path);
    const wrapped = await Promise.all(info.mxpackage.dependencies.map(resolvePackagePath));
    return [path, ...wrapped].map(packagePath => join(packagePath, "CHANGELOG.md"));
}

/**
 * Also reads the first-parent history, because a PR merged with a merge commit
 * often carries the issue key only in the merge commit's title.
 */
async function commitMessages(range: string, paths: string[]): Promise<string[]> {
    const pathArgs = paths.map(path => `'${path}'`).join(" ");
    const messages: string[] = [];
    for (const history of ["", "--first-parent"]) {
        const { stdout } = await exec(`git log ${history} --format=%B%x1e ${range} -- ${pathArgs}`, {
            stdio: "pipe"
        });
        messages.push(...stdout.split("\x1e"));
    }
    return messages;
}

function skip(reason: string): void {
    console.log(JSON.stringify({ status: "skipped", reason }));
}

function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

main().catch(error => {
    console.error(errorMessage(error));
    process.exit(1);
});
