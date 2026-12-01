#!/usr/bin/env node
/**
 * openspec-archive.mjs
 *
 * Finds the per-package OpenSpec changes a branch touches and either checks
 * that the finished ones are archived, or archives them.
 *
 * A touched change is "finished" when every task in its tasks.md is checked.
 *
 * Usage:
 *   node automation/scripts/openspec-archive.mjs check --base <ref> [--repo <dir>]
 *   node automation/scripts/openspec-archive.mjs archive --base <ref> [--repo <dir>]
 *
 * check:   validates every touched change; exits 1 if any fails validation or
 *          is finished but not archived. Changes with open tasks only warn.
 * archive: archives every finished touched change and makes one commit per
 *          package. Does not push.
 *
 * The OpenSpec CLI runs through npx at a pinned version. Set OPENSPEC_BIN to
 * use a different binary, e.g. a global install for local runs.
 */

import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

const OPENSPEC_VERSION = "1.4.1";
const CHANGE_PATH = /^(packages\/[^/]+\/[^/]+)\/openspec\/changes\/([^/]+)\//;

const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
        base: { type: "string" },
        repo: { type: "string", default: process.cwd() }
    }
});
const [mode] = positionals;
if (!["check", "archive"].includes(mode) || !values.base) {
    console.error("Usage: openspec-archive.mjs <check|archive> --base <ref> [--repo <dir>]");
    process.exit(2);
}
const repo = values.repo;

function run(cmd, args, cwd) {
    const result = spawnSync(cmd, args, { cwd, encoding: "utf8" });
    if (result.error) {
        throw result.error;
    }
    return { ok: result.status === 0, stdout: result.stdout, stderr: result.stderr };
}

function openspec(args, cwd) {
    const bin = process.env.OPENSPEC_BIN;
    return bin ? run(bin, args, cwd) : run("npx", ["--yes", `@fission-ai/openspec@${OPENSPEC_VERSION}`, ...args], cwd);
}

function git(args) {
    const result = run("git", args, repo);
    if (!result.ok) {
        throw new Error(`git ${args.join(" ")} failed:\n${result.stderr}`);
    }
    return result.stdout;
}

function touchedChanges() {
    const files = git(["diff", "--name-only", `${values.base}...HEAD`]).split("\n");
    const byKey = new Map();
    for (const file of files) {
        const match = CHANGE_PATH.exec(file);
        if (!match || match[2] === "archive") {
            continue;
        }
        const [, pkg, name] = match;
        const dir = join(repo, pkg, "openspec", "changes", name);
        if (existsSync(dir)) {
            byKey.set(`${pkg}/${name}`, { pkg, name, hasSpecs: existsSync(join(dir, "specs")) });
        }
    }
    return [...byKey.values()];
}

function withStatus(changes) {
    const listings = new Map();
    return changes.map(change => {
        if (!listings.has(change.pkg)) {
            const result = openspec(["list", "--json"], join(repo, change.pkg));
            if (!result.ok) {
                throw new Error(`openspec list failed in ${change.pkg}:\n${result.stderr}`);
            }
            listings.set(change.pkg, JSON.parse(result.stdout).changes);
        }
        const entry = listings.get(change.pkg).find(c => c.name === change.name);
        const finished = Boolean(entry && entry.totalTasks > 0 && entry.completedTasks === entry.totalTasks);
        return { ...change, finished, progress: entry ? `${entry.completedTasks}/${entry.totalTasks}` : "?" };
    });
}

function packageScope(pkg) {
    const { name } = JSON.parse(readFileSync(join(repo, pkg, "package.json"), "utf8"));
    return name.replace(/^@mendix\//, "");
}

function summary(lines) {
    const text = lines.join("\n");
    console.log(text);
    if (process.env.GITHUB_STEP_SUMMARY) {
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
    }
}

function check(changes) {
    const lines = ["## OpenSpec changes in this PR", ""];
    let failed = false;
    for (const change of changes) {
        const label = `\`${change.pkg}\` → \`${change.name}\` (tasks ${change.progress})`;
        // A change without specs/ (tooling or docs only) has no deltas, which validate rejects.
        const validation = change.hasSpecs
            ? openspec(["validate", change.name, "--type", "change", "--no-interactive"], join(repo, change.pkg))
            : { ok: true };
        if (!validation.ok) {
            failed = true;
            lines.push(
                `- ❌ ${label}: validation failed`,
                "",
                "```",
                (validation.stdout + validation.stderr).trim(),
                "```"
            );
            console.log(`::error::OpenSpec change ${change.pkg}/${change.name} failed validation`);
        } else if (change.finished) {
            failed = true;
            lines.push(
                `- ❌ ${label}: all tasks done but not archived. Add the \`openspec:archive\` label, or run \`cd ${change.pkg} && openspec archive ${change.name} -y\` and commit.`
            );
            console.log(`::error::OpenSpec change ${change.pkg}/${change.name} is finished but not archived`);
        } else {
            lines.push(`- ⚠️ ${label}: tasks still open, not archived yet`);
            console.log(`::warning::OpenSpec change ${change.pkg}/${change.name} has open tasks`);
        }
    }
    if (failed) {
        lines.push("", "Archive finished changes before requesting final review.");
    }
    summary(lines);
    return failed ? 1 : 0;
}

function archive(changes) {
    const finished = changes.filter(c => c.finished);
    if (finished.length === 0) {
        console.log("No finished OpenSpec changes to archive.");
        return 0;
    }
    const byPkg = Map.groupBy(finished, c => c.pkg);
    for (const [pkg, pkgChanges] of byPkg) {
        for (const { name, hasSpecs } of pkgChanges) {
            const args = hasSpecs ? ["archive", name, "-y"] : ["archive", name, "-y", "--skip-specs"];
            const result = openspec(args, join(repo, pkg));
            if (!result.ok) {
                console.error(`openspec archive ${name} failed in ${pkg}:\n${result.stdout}${result.stderr}`);
                return 1;
            }
            console.log(result.stdout.trim());
        }
        const names = pkgChanges.map(c => c.name);
        const subject =
            names.length === 1
                ? `chore(${packageScope(pkg)}): archive ${names[0]} openspec change`
                : `chore(${packageScope(pkg)}): archive ${names.join(", ")} openspec changes`;
        git(["add", "--all", join(pkg, "openspec")]);
        git(["commit", "--no-verify", "-m", subject]);
        console.log(`Committed: ${subject}`);
    }
    return 0;
}

const changes = withStatus(touchedChanges());
if (changes.length === 0) {
    console.log("PR touches no open OpenSpec changes.");
    process.exit(0);
}
process.exit(mode === "check" ? check(changes) : archive(changes));
