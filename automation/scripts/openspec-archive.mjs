#!/usr/bin/env node
/**
 * openspec-archive.mjs
 *
 * Keeps per-package OpenSpec changes from going stale once their work is merged.
 * A change counts as implemented when a pull request touches both the change folder
 * and code in the same package outside openspec/. A PR that only adds a proposal does not count.
 *
 * Usage:
 *   node automation/scripts/openspec-archive.mjs remind --base <ref> --out <file>
 *   node automation/scripts/openspec-archive.mjs batch --out <file> [--dry-run]
 *
 * remind: for a PR branch. Writes a markdown reminder listing the implemented changes in the
 *         PR, whether each is archived yet, its open tasks, and any validation problems. Never
 *         fails on them. Writes nothing when the PR implements no change.
 * batch:  for a main checkout. Archives every open change that a merged PR implemented with
 *         `openspec archive`, leaving open tasks unticked, and makes one commit per package.
 *         Writes a PR body and sets the `archived` and `failed` outputs. Needs
 *         GH_TOKEN and GITHUB_REPOSITORY to look up merged PRs. Does not push. With --dry-run
 *         it archives in the working tree but makes no commits, to preview the result.
 *
 * The OpenSpec CLI runs through npx at a pinned version unless OPENSPEC_BIN names a binary.
 */

import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

const OPENSPEC_VERSION = "1.4.1";
const MARKER = "<!-- openspec-archive-reminder -->";
const CHANGE_PATH = /^(packages\/[^/]+\/[^/]+)\/openspec\/changes\/([^/]+)\//;
const ARCHIVED_PATH = /^(packages\/[^/]+\/[^/]+)\/openspec\/changes\/archive\/\d{4}-\d{2}-\d{2}-([^/]+)\//;
const OPEN_TASK = /^\s*[-*] \[ \](.*)$/;

const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
        base: { type: "string" },
        out: { type: "string" },
        repo: { type: "string", default: process.cwd() },
        "dry-run": { type: "boolean", default: false }
    }
});
const [mode] = positionals;
if (!values.out || !(mode === "batch" || (mode === "remind" && values.base))) {
    console.error("Usage: openspec-archive.mjs remind --base <ref> --out <file> | batch --out <file>");
    process.exit(2);
}
const repo = values.repo;

function run(cmd, args, cwd = repo) {
    const result = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    if (result.error) {
        throw result.error;
    }
    return { ok: result.status === 0, output: `${result.stdout}${result.stderr}`.trim(), stdout: result.stdout };
}

function must(cmd, args, cwd) {
    const result = run(cmd, args, cwd);
    if (!result.ok) {
        throw new Error(`${cmd} ${args.join(" ")} failed:\n${result.output}`);
    }
    return result.stdout;
}

function openspec(args, cwd) {
    const bin = process.env.OPENSPEC_BIN;
    return bin ? run(bin, args, cwd) : run("npx", ["--yes", `@fission-ai/openspec@${OPENSPEC_VERSION}`, ...args], cwd);
}

function changeDir(change) {
    return join(repo, change.pkg, "openspec", "changes", change.name);
}

function hasSpecs(change) {
    return existsSync(join(changeDir(change), "specs"));
}

function validate(change) {
    // A change without specs/ (tooling or docs only) has no deltas, which validate rejects.
    if (!hasSpecs(change)) {
        return { ok: true };
    }
    return openspec(["validate", change.name, "--type", "change", "--no-interactive"], join(repo, change.pkg));
}

function touchesPackageCode(files, pkg) {
    return files.some(file => file.startsWith(`${pkg}/`) && !file.startsWith(`${pkg}/openspec/`));
}

function openTasks(change) {
    const file = join(changeDir(change), "tasks.md");
    if (!existsSync(file)) {
        return [];
    }
    return readFileSync(file, "utf8")
        .split("\n")
        .map(line => OPEN_TASK.exec(line))
        .filter(Boolean)
        .map(match => match[1].trim());
}

function codeBlock(text) {
    return ["", "```", text, "```", ""];
}

function remind() {
    const files = must("git", ["diff", "--name-only", `${values.base}...HEAD`])
        .split("\n")
        .filter(Boolean);
    const changes = new Map();
    for (const file of files) {
        const archived = ARCHIVED_PATH.exec(file);
        const open = archived ? null : CHANGE_PATH.exec(file);
        const match = archived ?? open;
        if (!match || (open && match[2] === "archive")) {
            continue;
        }
        const [, pkg, name] = match;
        const key = `${pkg}/${name}`;
        const isOpen = existsSync(changeDir({ pkg, name }));
        if (touchesPackageCode(files, pkg) && (isOpen || archived)) {
            changes.set(key, { pkg, name, archived: !isOpen });
        }
    }
    if (changes.size === 0) {
        console.log("PR implements no OpenSpec change.");
        return;
    }

    const lines = [MARKER, "### OpenSpec changes in this PR", ""];
    let pending = false;
    for (const change of changes.values()) {
        const label = `\`${change.pkg}\` → \`${change.name}\``;
        if (change.archived) {
            lines.push(`- ✅ ${label}: archived`);
            continue;
        }
        pending = true;
        const validation = validate(change);
        const tasks = openTasks(change);
        lines.push(`- 📌 ${label}: not archived yet`);
        if (tasks.length > 0) {
            lines.push(`  - Open tasks. Tick the ones this PR finished:`, ...tasks.map(task => `    - [ ] ${task}`));
        }
        if (!validation.ok) {
            lines.push(`  - ⚠️ Validation failed, so archiving will fail too:`, ...codeBlock(validation.output));
        }
    }
    if (pending) {
        lines.push(
            "",
            "Before merge, tick the finished tasks in `tasks.md`, archive the change and ask for re-approval:",
            "",
            "```bash",
            ...[...changes.values()]
                .filter(c => !c.archived)
                .map(c => `cd ${c.pkg} && openspec archive ${c.name} -y && cd -`),
            "```",
            "",
            "Or skip it: the weekly OpenSpec archive PR picks up merged changes."
        );
    }
    writeFileSync(values.out, `${lines.join("\n")}\n`);
    console.log(lines.join("\n"));
}

function openChanges() {
    const packages = must("git", ["ls-files", "packages/*/*/openspec/changes/*/*"])
        .split("\n")
        .map(file => CHANGE_PATH.exec(file))
        .filter(match => match && match[2] !== "archive");
    const byKey = new Map(packages.map(([, pkg, name]) => [`${pkg}/${name}`, { pkg, name }]));
    return [...byKey.values()].filter(change => existsSync(changeDir(change)));
}

const prFiles = new Map();

function github(path) {
    return JSON.parse(must("gh", ["api", "--paginate", "--slurp", path]) || "[]").flat();
}

function implementingPr(change) {
    const repository = process.env.GITHUB_REPOSITORY;
    const commits = must("git", ["log", "--format=%H", "--", join(change.pkg, "openspec", "changes", change.name)])
        .split("\n")
        .filter(Boolean);
    for (const sha of commits) {
        const prs = github(`repos/${repository}/commits/${sha}/pulls`).filter(pr => pr.merged_at);
        for (const pr of prs) {
            if (!prFiles.has(pr.number)) {
                const files = github(`repos/${repository}/pulls/${pr.number}/files?per_page=100`);
                prFiles.set(
                    pr.number,
                    files.map(f => f.filename)
                );
            }
            if (touchesPackageCode(prFiles.get(pr.number), change.pkg)) {
                return pr.number;
            }
        }
    }
    return null;
}

function packageScope(pkg) {
    const { name } = JSON.parse(readFileSync(join(repo, pkg, "package.json"), "utf8"));
    return name.replace(/^@mendix\//, "");
}

function batch() {
    const archived = [];
    const skipped = [];
    const failed = [];
    const ready = [];

    for (const change of openChanges()) {
        const pr = implementingPr(change);
        if (pr === null) {
            skipped.push(change);
        } else {
            ready.push({ ...change, pr });
        }
    }

    for (const [pkg, changes] of Map.groupBy(ready, c => c.pkg)) {
        const done = [];
        for (const change of changes) {
            const validation = validate(change);
            if (!validation.ok) {
                failed.push({ ...change, output: validation.output });
                continue;
            }
            const tasks = openTasks(change);
            const args = ["archive", change.name, "-y", ...(hasSpecs(change) ? [] : ["--skip-specs"])];
            const result = openspec(args, join(repo, pkg));
            if (!result.ok) {
                // Successful archives are staged, so this only drops what the failed one left behind.
                must("git", ["checkout", "--", join(pkg, "openspec")]);
                must("git", ["clean", "-fdq", "--", join(pkg, "openspec")]);
                failed.push({ ...change, output: result.output });
                continue;
            }
            must("git", ["add", "--all", join(pkg, "openspec")]);
            done.push({ ...change, tasks });
        }
        if (done.length === 0) {
            continue;
        }
        const names = done.map(c => c.name).join(", ");
        const noun = done.length === 1 ? "change" : "changes";
        const subject = `chore(${packageScope(pkg)}): archive ${names} openspec ${noun}`;
        if (values["dry-run"]) {
            console.log(`Dry run, would commit: ${subject}`);
        } else {
            must("git", ["commit", "--no-verify", "-m", subject]);
        }
        archived.push(...done);
    }

    const lines = [
        "Weekly archive of OpenSpec changes whose work is merged. A change qualifies when a merged PR touched both the change and code in its package.",
        ""
    ];
    if (archived.length > 0) {
        lines.push("### Archived", "");
        for (const change of archived) {
            lines.push(`- \`${change.pkg}\` → \`${change.name}\` (#${change.pr})`);
            if (change.tasks.length > 0) {
                lines.push(`  - archived with open tasks:`, ...change.tasks.map(task => `    - [ ] ${task}`));
            }
        }
        lines.push("");
    }
    if (failed.length > 0) {
        lines.push("### Not archived: validation or archive failed", "");
        for (const change of failed) {
            lines.push(`- \`${change.pkg}\` → \`${change.name}\` (#${change.pr})`, ...codeBlock(change.output));
        }
    }
    if (skipped.length > 0) {
        lines.push("### Skipped: no merged PR with code yet", "");
        for (const change of skipped) {
            lines.push(`- \`${change.pkg}\` → \`${change.name}\``);
        }
        lines.push("");
    }
    lines.push(
        "Open tasks stay unticked: the bot cannot tell whether they were done or dropped. If you know one was done, tick it in the archived `tasks.md` on this branch before merging."
    );

    writeFileSync(values.out, `${lines.join("\n")}\n`);
    console.log(lines.join("\n"));
    if (process.env.GITHUB_STEP_SUMMARY) {
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
    }
    if (process.env.GITHUB_OUTPUT) {
        appendFileSync(process.env.GITHUB_OUTPUT, `archived=${archived.length}\nfailed=${failed.length}\n`);
    }
}

if (mode === "remind") {
    remind();
} else {
    batch();
}
