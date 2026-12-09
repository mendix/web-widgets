#!/usr/bin/env node
// Collects the CI dashboard data: open PRs and PRs closed in the last --closed-days, the latest `Run build jobs` run
// of each and of main, and the stage results those runs uploaded (ci-stage-* artifacts). Writes the page data and the
// input of the AI analysis, and sets the `needs-analysis` output.
// Usage: ci-dashboard-status --status dashboard/status.json --analysis-dir dashboard/ci-analysis [--closed-days 7]
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { parseArgs, promisify } from "node:util";
import {
    TEST_STAGES,
    analysisInput,
    buildDashboard,
    cleanStageSummary,
    needsAnalysis,
    stagesFromJobs
} from "../lib/dashboard.mjs";
import { setOutput } from "../lib/markdown.mjs";

const { values } = parseArgs({
    options: {
        status: { type: "string", default: "dashboard/status.json" },
        "analysis-dir": { type: "string", default: "dashboard/ci-analysis" },
        "closed-days": { type: "string", default: "7" }
    }
});

const REPO = process.env.GITHUB_REPOSITORY ?? "mendix/web-widgets";
const WORKFLOW = "BuildJobs.yml";
const MAIN_RUNS = 5;
const PARALLEL = 8;
const PR_FIELDS = [
    "number",
    "title",
    "url",
    "author",
    "isDraft",
    "state",
    "headRefName",
    "headRefOid",
    "isCrossRepository",
    "labels",
    "createdAt",
    "updatedAt",
    "closedAt",
    "mergedAt",
    "files",
    "comments"
].join(",");

const execFileAsync = promisify(execFile);
const errors = [];

async function gh(args) {
    const { stdout } = await execFileAsync("gh", args, { maxBuffer: 256 * 1024 * 1024 });
    return stdout;
}

const api = async path => JSON.parse(await gh(["api", path]));

/** Runs `fn` over `items`, PARALLEL at a time, keeping their order. */
async function mapLimit(items, fn) {
    const results = new Array(items.length);
    let next = 0;
    const worker = async () => {
        while (next < items.length) {
            const index = next++;
            results[index] = await fn(items[index], index);
        }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL, items.length) }, worker));
    return results;
}

async function listPrs(closedDays) {
    const since = new Date(Date.now() - closedDays * 864e5).toISOString().slice(0, 10);
    const list = async args =>
        JSON.parse(await gh(["pr", "list", "--repo", REPO, "--limit", "300", "--json", PR_FIELDS, ...args]));
    const [open, closed] = await Promise.all([
        list(["--state", "open"]),
        list(["--state", "closed", "--search", `closed:>=${since}`])
    ]);
    return [...open, ...closed];
}

async function stageSummaries(runId, dir) {
    try {
        await gh(["run", "download", String(runId), "--repo", REPO, "--pattern", "ci-stage-*", "--dir", dir]);
    } catch {
        // Runs from before the stage results were uploaded have none: gh exits with "no valid artifacts found".
        return {};
    }
    const summaries = {};
    for (const stage of TEST_STAGES) {
        const file = join(dir, `ci-stage-${stage}`, `${stage}.json`);
        if (existsSync(file)) {
            try {
                summaries[stage] = cleanStageSummary(JSON.parse(readFileSync(file, "utf8")));
            } catch (error) {
                errors.push(`Run ${runId}: could not read the ${stage} stage result (${error.message})`);
            }
        }
    }
    return summaries;
}

/** A run with its stages and, once it completed, the stage results it uploaded. */
async function loadRun(raw, scratch) {
    const run = {
        id: raw.id,
        url: raw.html_url,
        attempt: raw.run_attempt,
        status: raw.status,
        conclusion: raw.conclusion,
        createdAt: raw.created_at,
        sha: raw.head_sha,
        title: raw.display_title,
        format: "old",
        stages: [],
        stageSummaries: {}
    };
    try {
        const { jobs } = await api(`repos/${REPO}/actions/runs/${raw.id}/jobs?per_page=100`);
        Object.assign(run, stagesFromJobs(jobs));
        if (run.format === "new" && run.status === "completed") {
            run.stageSummaries = await stageSummaries(raw.id, join(scratch, String(raw.id)));
        }
    } catch (error) {
        errors.push(`Run ${raw.id}: ${error.message.split("\n")[0]}`);
    }
    return run;
}

async function latestPrRun(pr) {
    const { workflow_runs: runs } = await api(
        `repos/${REPO}/actions/workflows/${WORKFLOW}/runs?event=pull_request&head_sha=${pr.headRefOid}&per_page=20`
    );
    return runs.sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
}

async function main() {
    const scratch = mkdtempSync(join(tmpdir(), "ci-dashboard-"));
    try {
        const closedDays = Number(values["closed-days"]);
        const rawPrs = await listPrs(closedDays);

        const prs = await mapLimit(rawPrs, async pr => {
            let run = null;
            try {
                const raw = await latestPrRun(pr);
                run = raw ? await loadRun(raw, scratch) : null;
            } catch (error) {
                errors.push(`PR #${pr.number}: ${error.message.split("\n")[0]}`);
            }
            return {
                number: pr.number,
                title: pr.title,
                url: pr.url,
                author: pr.author?.login ?? "",
                draft: pr.isDraft,
                state: pr.state,
                branch: pr.headRefName,
                fork: pr.isCrossRepository,
                labels: (pr.labels ?? []).map(label => label.name),
                createdAt: pr.createdAt,
                updatedAt: pr.updatedAt,
                closedAt: pr.closedAt || null,
                mergedAt: pr.mergedAt || null,
                files: (pr.files ?? []).map(file => file.path),
                comments: pr.comments ?? [],
                run
            };
        });

        const { workflow_runs: rawMain } = await api(
            `repos/${REPO}/actions/workflows/${WORKFLOW}/runs?event=push&branch=main&status=completed&per_page=${MAIN_RUNS}`
        );
        const mainRuns = await mapLimit(rawMain, raw => loadRun(raw, scratch));

        const status = buildDashboard({
            repo: REPO,
            generatedAt: new Date().toISOString(),
            closedDays,
            prs: prs.sort((a, b) => b.number - a.number),
            mainRuns,
            errors
        });

        mkdirSync(dirname(values.status), { recursive: true });
        writeFileSync(values.status, JSON.stringify(status));
        const analysisDir = values["analysis-dir"];
        mkdirSync(analysisDir, { recursive: true });
        for (const [file, contents] of Object.entries(analysisInput(status))) {
            writeFileSync(join(analysisDir, file), JSON.stringify(contents, null, 1));
        }

        const counts = status.prs.reduce((acc, pr) => ({ ...acc, [pr.category]: (acc[pr.category] ?? 0) + 1 }), {});
        setOutput("needs-analysis", needsAnalysis(status));
        console.log(JSON.stringify({ prs: counts, main: status.main[0]?.conclusion ?? null, errors: errors.length }));
    } finally {
        rmSync(scratch, { recursive: true, force: true });
    }
}

main().catch(error => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
});
