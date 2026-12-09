// The data of the CI dashboard: open and recently closed PRs with the stages and failed tests of their latest
// `Run build jobs` run, plus facts about each failure that the AI analysis must stick to. Pure functions; the
// GitHub calls are in bin/ci-dashboard-status.mjs.

export const STAGES = [
    { id: "static", label: "Static checks", test: false },
    { id: "unit", label: "Unit tests", test: true },
    { id: "component", label: "Component tests", test: true },
    { id: "build", label: "Build", test: false },
    { id: "e2e", label: "E2E tests", test: true }
];

/** Stages whose result comes with a `ci-stage-<id>` artifact (test-summary --json). */
export const TEST_STAGES = STAGES.filter(stage => stage.test).map(stage => stage.id);

export const CAUSES = ["pr_change", "flaky", "failing_on_main", "infra", "recurring", "unknown"];

const FAILED = new Set(["failure", "timed_out", "startup_failure"]);
const MAX = { title: 200, text: 300, path: 300, name: 100, tests: 50, packages: 300 };

function stageOfJob(name) {
    if (name === "Static checks") return "static";
    if (name === "Unit tests") return "unit";
    if (name === "Component tests") return "component";
    if (name === "Build") return "build";
    if (name === "Plan E2E chunks" || name === "E2E report" || /^E2E tests \(\d+\/\d+\)$/.test(name)) return "e2e";
    return null;
}

function combinedConclusion(jobs) {
    if (jobs.some(job => job.status !== "completed")) return null;
    const conclusions = jobs.map(job => job.conclusion);
    if (conclusions.some(conclusion => FAILED.has(conclusion))) return "failure";
    if (conclusions.includes("cancelled")) return "cancelled";
    if (conclusions.includes("success")) return "success";
    return "skipped";
}

const time = iso => (iso ? Date.parse(iso) : NaN);

/**
 * The stages of a run from its jobs. Runs from before the stage split have none of these jobs: `format` is "old".
 * A run without jobs (queued, or a fork's run waiting for approval) is "pending".
 * @param {Array<{ name: string, status: string, conclusion: string | null, started_at?: string, completed_at?: string, html_url: string }>} jobs
 */
export function stagesFromJobs(jobs) {
    if (!jobs.length) {
        return { format: "pending", stages: [] };
    }
    const byStage = new Map();
    for (const job of jobs) {
        const stage = stageOfJob(job.name);
        if (stage) {
            byStage.set(stage, [...(byStage.get(stage) ?? []), job]);
        }
    }
    if (!byStage.has("static") && !byStage.has("unit")) {
        return { format: "old", stages: [] };
    }
    const stages = STAGES.filter(stage => byStage.has(stage.id)).map(stage => {
        const stageJobs = byStage.get(stage.id);
        const ran = stageJobs.filter(job => job.conclusion !== "skipped" && job.started_at);
        const starts = ran.map(job => time(job.started_at)).filter(Number.isFinite);
        const ends = ran.map(job => time(job.completed_at)).filter(Number.isFinite);
        const failedJob = stageJobs.find(job => FAILED.has(job.conclusion));
        const report = stageJobs.find(job => job.name === "E2E report");
        return {
            id: stage.id,
            label: stage.label,
            conclusion: combinedConclusion(stageJobs),
            duration: starts.length && ends.length ? Math.max(...ends) - Math.min(...starts) : null,
            url: (failedJob ?? report ?? stageJobs[0]).html_url
        };
    });
    return { format: "new", stages };
}

const text = (value, max) =>
    typeof value === "string"
        ? value
              // eslint-disable-next-line no-control-regex -- stage results of fork PRs may contain any characters
              .replace(/[\u0000-\u001f\u007f]+/g, " ")
              .trim()
              .slice(0, max)
        : "";
const count = value => (Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0);
const list = (value, max) => (Array.isArray(value) ? value.slice(0, max) : []);

/**
 * A stage result read from a run's artifact. Runs of fork PRs upload whatever their branch writes, so only the known
 * fields are kept, with their types checked and their strings capped.
 */
export function cleanStageSummary(raw) {
    if (!raw || typeof raw !== "object" || raw.format !== 1) {
        return null;
    }
    const test = item => ({
        package: text(item?.package, MAX.name),
        title: text(item?.title, MAX.text),
        file: text(item?.file, MAX.path) || null,
        line: Number.isInteger(item?.line) && item.line > 0 ? item.line : null
    });
    const totals = raw.totals ?? {};
    return {
        totals: Object.fromEntries(
            ["tests", "passed", "failed", "skipped", "flaky", "packages"].map(key => [key, count(totals[key])])
        ),
        packages: list(raw.packages, MAX.packages).map(item => ({
            name: text(item?.name, MAX.name),
            status: ["passed", "failed", "skipped"].includes(item?.status) ? item.status : "skipped",
            cached: item?.cached === true,
            tests: count(item?.tests),
            failed: count(item?.failed),
            flaky: count(item?.flaky),
            duration: count(item?.duration)
        })),
        failedTests: list(raw.failedTests, MAX.tests).map(item => ({
            ...test(item),
            message: text(item?.message, MAX.text)
        })),
        flakyTests: list(raw.flakyTests, MAX.tests).map(item => ({ ...test(item), retries: count(item?.retries) })),
        failedTasks: list(raw.failedTasks, MAX.tests).map(item => ({
            package: text(item?.package, MAX.name),
            task: text(item?.task, MAX.name)
        })),
        omitted: { failedTests: count(raw.omitted?.failedTests), flakyTests: count(raw.omitted?.flakyTests) }
    };
}

const PACKAGE_DIR = /^packages\/[^/]+\/([^/]+)\//;

/**
 * The package folders a PR changes, and whether it changes code that other packages build or test with: shared
 * packages, automation, workflows or root config. Docs alone don't count.
 */
export function changedPackages(paths) {
    const packages = new Set();
    let touchesShared = false;
    for (const path of paths) {
        const dir = path.match(PACKAGE_DIR)?.[1];
        if (path.startsWith("packages/shared/") || path.startsWith("automation/") || path.startsWith(".github/")) {
            touchesShared = true;
        } else if (!path.includes("/") && !path.endsWith(".md")) {
            touchesShared = true;
        }
        if (dir) {
            packages.add(dir);
        }
    }
    return { packages: [...packages].sort(), touchesShared };
}

/**
 * The latest AI code review on a PR: its verdict line, and whether it is older than the push the run tested.
 * @param {Array<{ author?: { login?: string }, body?: string, createdAt: string, url: string }>} comments
 */
export function latestReview(comments, pushedAt) {
    const review = comments
        .filter(comment => comment.author?.login === "github-actions" && comment.body?.startsWith("## AI Code Review"))
        .at(-1);
    if (!review) {
        return null;
    }
    const verdict = review.body
        .split("\n")
        .find(line => line.startsWith("> "))
        ?.slice(2);
    return {
        verdict: text(verdict ?? "Review posted", 160),
        url: review.url,
        createdAt: review.createdAt,
        stale: pushedAt ? time(review.createdAt) < time(pushedAt) : false
    };
}

/** merged · closed · failing · passing · running · no-ci */
export function prCategory(state, run) {
    if (state === "MERGED") return "merged";
    if (state === "CLOSED") return "closed";
    if (!run) return "no-ci";
    if (run.status !== "completed" || run.conclusion === "action_required") return "running";
    if (run.format !== "new") return "no-ci";
    if (run.conclusion === "success") return "passing";
    if (FAILED.has(run.conclusion)) return "failing";
    return "no-ci";
}

const keyOf = (stage, test) => `${stage}\u0000${test.package}\u0000${test.title}`;

function runTests(run, field) {
    return TEST_STAGES.flatMap(stage =>
        (run?.stageSummaries?.[stage]?.[field] ?? []).map(test => ({ stage, ...test }))
    );
}

function stageView(run) {
    return run.stages.map(stage => {
        const summary = run.stageSummaries?.[stage.id];
        return {
            ...stage,
            totals: summary?.totals ?? null,
            cachedPackages: summary ? summary.packages.filter(item => item.cached).length : null
        };
    });
}

function runView(run) {
    return {
        id: run.id,
        url: run.url,
        attempt: run.attempt,
        status: run.status,
        conclusion: run.conclusion,
        createdAt: run.createdAt,
        format: run.format
    };
}

/**
 * Everything the dashboard shows, from the collected PRs and runs.
 * @param {{
 *   repo: string,
 *   generatedAt: string,
 *   closedDays: number,
 *   prs: Array<{ number: number, title: string, url: string, author: string, draft: boolean, state: string, branch: string,
 *     fork: boolean, labels: string[], createdAt: string, updatedAt: string, closedAt: string | null, mergedAt: string | null,
 *     files: string[], comments: object[], run: object | null }>,
 *   mainRuns: object[],
 *   errors?: string[]
 * }} input A run is `{ id, url, attempt, status, conclusion, createdAt, format, stages, stageSummaries, sha?, title? }`.
 */
export function buildDashboard({ repo, generatedAt, closedDays, prs, mainRuns, errors = [] }) {
    const completedMain = mainRuns.filter(run => run.format === "new" && run.status === "completed");
    const latestMain = completedMain[0] ?? null;
    const flakyKeys = new Set(
        [...prs.map(pr => pr.run), ...mainRuns].flatMap(run => runTests(run, "flakyTests")).map(t => keyOf(t.stage, t))
    );
    const mainFailedKeys = new Set(
        completedMain.flatMap(run => runTests(run, "failedTests")).map(t => keyOf(t.stage, t))
    );
    const failingPrsByKey = new Map();
    for (const pr of prs) {
        for (const test of runTests(pr.run, "failedTests")) {
            const key = keyOf(test.stage, test);
            failingPrsByKey.set(key, new Set([...(failingPrsByKey.get(key) ?? []), pr.number]));
        }
    }

    const prViews = prs.map(pr => {
        const run = pr.run;
        const { packages, touchesShared } = changedPackages(pr.files);
        const category = prCategory(pr.state, run);
        const stages = run?.format === "new" ? stageView(run) : [];
        const stageUrl = id => stages.find(stage => stage.id === id)?.url ?? run?.url;
        const failedTests = runTests(run, "failedTests").map(test => {
            const key = keyOf(test.stage, test);
            return {
                ...test,
                jobUrl: stageUrl(test.stage),
                evidence: {
                    inChangedPackage: packages.includes(test.package),
                    failsOnMain: mainFailedKeys.has(key),
                    failingPrs: [...(failingPrsByKey.get(key) ?? [])].filter(number => number !== pr.number),
                    recoveredOnRetry: flakyKeys.has(key)
                }
            };
        });
        const failedStages = stages.filter(stage => stage.conclusion === "failure");
        const failedTasks = TEST_STAGES.flatMap(stage =>
            (run?.stageSummaries?.[stage]?.failedTasks ?? []).map(task => ({ stage, ...task }))
        );
        // A test stage that failed with neither a failed test nor a failed task: the job broke around the tests
        // (setup, Docker, a timeout). Without its stage result there's no telling, so that isn't counted.
        const failedWithoutTests = failedStages
            .filter(stage => TEST_STAGES.includes(stage.id) && run.stageSummaries?.[stage.id])
            .filter(stage => !failedTests.some(test => test.stage === stage.id))
            .filter(stage => !failedTasks.some(task => task.stage === stage.id))
            .map(stage => stage.id);
        const mainFailedStages = new Set(
            (latestMain ? stageView(latestMain) : []).filter(stage => stage.conclusion === "failure").map(s => s.id)
        );

        const supported = new Set(["unknown"]);
        if (
            failedTests.some(test => test.evidence.inChangedPackage) ||
            failedTasks.some(task => packages.includes(task.package)) ||
            touchesShared ||
            failedStages.some(stage => !TEST_STAGES.includes(stage.id))
        ) {
            supported.add("pr_change");
        }
        if (failedTests.some(test => test.evidence.recoveredOnRetry)) supported.add("flaky");
        if (
            failedTests.some(test => test.evidence.failsOnMain) ||
            failedStages.some(stage => mainFailedStages.has(stage.id))
        ) {
            supported.add("failing_on_main");
        }
        if (failedWithoutTests.length) supported.add("infra");
        if (failedTests.some(test => test.evidence.failingPrs.length)) supported.add("recurring");

        return {
            number: pr.number,
            title: text(pr.title, MAX.title),
            url: pr.url,
            author: pr.author,
            draft: pr.draft,
            state: pr.state.toLowerCase(),
            category,
            branch: text(pr.branch, MAX.name),
            fork: pr.fork,
            labels: pr.labels,
            createdAt: pr.createdAt,
            updatedAt: pr.updatedAt,
            closedAt: pr.closedAt,
            mergedAt: pr.mergedAt,
            changedPackages: packages,
            touchesShared,
            review: latestReview(pr.comments, run?.createdAt),
            run: run ? runView(run) : null,
            stages,
            failedTests,
            failedWithoutTests,
            failedTasks,
            flakyTests: runTests(run, "flakyTests"),
            missingStageResults:
                run?.format === "new" && run.status === "completed"
                    ? stages
                          .filter(stage => TEST_STAGES.includes(stage.id))
                          .filter(stage => ["success", "failure"].includes(stage.conclusion))
                          .filter(stage => !run.stageSummaries?.[stage.id])
                          .map(stage => stage.id)
                    : [],
            supportedCauses: category === "failing" ? CAUSES.filter(cause => supported.has(cause)) : []
        };
    });

    const recurring = [...failingPrsByKey.entries()]
        .map(([key, numbers]) => ({ key, numbers: [...numbers].sort((a, b) => a - b) }))
        .filter(({ key, numbers }) => numbers.length > 1 || (numbers.length === 1 && mainFailedKeys.has(key)))
        .map(({ key, numbers }) => {
            const [stage, pkg, title] = key.split("\u0000");
            const example = prViews.flatMap(pr => pr.failedTests).find(test => keyOf(test.stage, test) === key);
            return {
                stage,
                package: pkg,
                title,
                message: example?.message ?? "",
                prs: numbers,
                onMain: mainFailedKeys.has(key)
            };
        })
        .sort((a, b) => b.prs.length - a.prs.length || a.package.localeCompare(b.package));

    const flakyByKey = new Map();
    const addFlaky = (test, source) => {
        const key = keyOf(test.stage, test);
        const entry = flakyByKey.get(key) ?? { stage: test.stage, package: test.package, title: test.title, seen: [] };
        entry.seen.push({ ...source, retries: test.retries });
        flakyByKey.set(key, entry);
    };
    for (const pr of prs) {
        runTests(pr.run, "flakyTests").forEach(test => addFlaky(test, { pr: pr.number, runUrl: pr.run.url }));
    }
    for (const run of completedMain) {
        runTests(run, "flakyTests").forEach(test => addFlaky(test, { main: run.sha, runUrl: run.url }));
    }

    return {
        generatedAt,
        repo,
        window: { closedDays },
        main: completedMain.slice(0, 5).map(run => ({
            ...runView(run),
            sha: run.sha,
            title: text(run.title, MAX.title),
            stages: stageView(run),
            failedTests: runTests(run, "failedTests").map(test => ({
                ...test,
                jobUrl: run.stages.find(s => s.id === test.stage)?.url ?? run.url
            }))
        })),
        prs: prViews,
        recurring,
        flaky: [...flakyByKey.values()].sort(
            (a, b) => b.seen.length - a.seen.length || a.package.localeCompare(b.package)
        ),
        analysis: null,
        errors
    };
}

/** Whether there is anything for the AI to explain: a failing open PR, or main failing. */
export function needsAnalysis(status) {
    return (
        status.prs.some(pr => pr.state === "open" && pr.category === "failing") ||
        status.main[0]?.conclusion === "failure"
    );
}

/**
 * The input of the AI analysis: an overview of every PR, and one file per failing open PR with its failed tests and
 * the facts about them. Links are left out: the analysis doesn't need them, and the page adds its own.
 * @returns {Record<string, object>} File name → contents.
 */
export function analysisInput(status) {
    const stageResults = stages => Object.fromEntries(stages.map(stage => [stage.id, stage.conclusion]));
    const failing = status.prs.filter(pr => pr.state === "open" && pr.category === "failing");
    const files = {
        "overview.json": {
            generatedAt: status.generatedAt,
            main: status.main.map(run => ({
                sha: run.sha?.slice(0, 7),
                title: run.title,
                createdAt: run.createdAt,
                conclusion: run.conclusion,
                stages: stageResults(run.stages),
                failedTests: run.failedTests.slice(0, 20).map(({ stage, package: pkg, title, message }) => ({
                    stage,
                    package: pkg,
                    title,
                    message
                }))
            })),
            prs: status.prs.map(pr => ({
                number: pr.number,
                title: pr.title,
                state: pr.state,
                category: pr.category,
                draft: pr.draft,
                changedPackages: pr.changedPackages,
                touchesShared: pr.touchesShared,
                createdAt: pr.createdAt,
                mergedAt: pr.mergedAt,
                closedAt: pr.closedAt,
                stages: stageResults(pr.stages),
                failedTestCount: pr.failedTests.length,
                detailsFile: failing.includes(pr) ? `pr-${pr.number}.json` : null
            })),
            recurring: status.recurring,
            flaky: status.flaky.map(({ stage, package: pkg, title, seen }) => ({
                stage,
                package: pkg,
                title,
                prs: seen.filter(item => item.pr).map(item => item.pr),
                onMain: seen.some(item => item.main)
            }))
        }
    };
    for (const pr of failing) {
        files[`pr-${pr.number}.json`] = {
            number: pr.number,
            title: pr.title,
            draft: pr.draft,
            changedPackages: pr.changedPackages,
            touchesShared: pr.touchesShared,
            runAttempt: pr.run?.attempt,
            stages: pr.stages.map(({ id, conclusion, duration, totals }) => ({ id, conclusion, duration, totals })),
            failedTests: pr.failedTests.map(test => ({ ...test, jobUrl: undefined })),
            failedWithoutTests: pr.failedWithoutTests,
            failedTasks: pr.failedTasks,
            missingStageResults: pr.missingStageResults,
            flakyTests: pr.flakyTests,
            supportedCauses: pr.supportedCauses
        };
    }
    return files;
}
