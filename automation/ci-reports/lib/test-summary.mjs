import { stripAnsi } from "./ctrf.mjs";
import { cell, codeBlock, details, escapeHtml, formatCount, formatDuration } from "./markdown.mjs";
import { packageOf, statsLine, summarizeReports, testTitle } from "./stats.mjs";
import { logTail } from "./turbo.mjs";

const ICON = { passed: "✅", failed: "❌", skipped: "⏭️" };
const MAX_FAILED_TESTS = 50;
const MAX_LOGS = 15;
const TRACE_LINES = 30;

// Every package is in the @mendix scope; without it, names fit the narrow job summary column.
const shortName = name => name.replace(/^@mendix\//, "");
const number = value => (value ? value.toLocaleString("en-US") : "·");

function span(starts, ends) {
    const from = starts.filter(Number.isFinite);
    const to = ends.filter(Number.isFinite);
    return from.length && to.length ? Math.max(...to) - Math.min(...from) : NaN;
}

function failedTestDetails(test) {
    // Playwright reports absolute runner paths; from `packages/` on is what a reviewer looks for.
    const file = test.filePath?.replace(/^.*?(?=packages\/)/, "");
    const location = file ? `\`${file}${test.line ? `:${test.line}` : ""}\`` : "";
    const trace = stripAnsi(test.trace || test.message || "No error message")
        .trimEnd()
        .split("\n")
        .filter(line => !/^\s+at .*(node_modules|node:internal|<anonymous>)/.test(line))
        .map(line => line.replace(/\/[^\s()]*?\/(?=packages\/)/g, ""));
    const shown = trace.slice(0, TRACE_LINES).join("\n") + (trace.length > TRACE_LINES ? "\n…" : "");
    const summary = `<code>${escapeHtml(shortName(packageOf(test) ?? ""))}</code> · ${escapeHtml(testTitle(test))}`;
    return details(summary, [location, codeBlock(shown)].filter(Boolean).join("\n\n"));
}

/**
 * One summary for a test stage: a headline, one table with a row per package and a total, then what the table can't
 * show: each failed test with its error, the log of packages that failed without a failed test (a type error, a
 * dependency that didn't build), and flaky tests.
 * @param {{
 *   title: string,
 *   reports: object[],
 *   allRows?: ReturnType<typeof import("./turbo.mjs").collectTasks>,
 *   taskNames?: string[],
 *   readLog?: (file: string) => string | undefined
 * }} input `allRows` are the turbo tasks of the job; without them the packages come from the reports alone.
 * @returns {{ markdown: string, details: string }}
 */
export function renderTestSummary({ title, reports, allRows = [], taskNames = [], readLog = () => undefined }) {
    const tests = reports.flatMap(report => report.results?.tests ?? []);
    const taskRows = allRows.filter(row => taskNames.includes(row.task));

    const packages = new Map(taskRows.map(row => [row.package, { name: row.package, row, tests: [] }]));
    for (const test of tests) {
        const name = packageOf(test) ?? "—";
        if (!packages.has(name)) {
            packages.set(name, { name, tests: [] });
        }
        packages.get(name).tests.push(test);
    }

    if (!packages.size && !allRows.some(row => row.status === "failed")) {
        const text = "No affected packages: nothing to run";
        return { markdown: `### ${title}\n\n> ⏭️ ${text}.`, details: text };
    }

    const entries = [...packages.values()].map(entry => {
        const stats = summarizeReports([{ results: { tests: entry.tests } }]);
        const status = entry.row?.status ?? (stats.failed ? "failed" : "passed");
        return { ...entry, stats, status: stats.failed ? "failed" : status };
    });
    entries.sort(
        (a, b) => Number(b.status === "failed") - Number(a.status === "failed") || a.name.localeCompare(b.name)
    );

    const totals = summarizeReports(reports);
    const failedTests = tests.filter(test => test.status === "failed");
    const flakyTests = tests.filter(test => test.flaky);
    const knownBugs = tests.filter(test => test.extra?.knownBug).length;
    const failedWithoutTests = [
        ...entries.filter(entry => entry.row?.status === "failed" && !entry.stats.failed).map(entry => entry.row),
        ...allRows.filter(row => row.status === "failed" && !taskNames.includes(row.task))
    ];
    const failedPackages = entries.filter(entry => entry.status === "failed").length;
    const cached = taskRows.filter(row => row.cached).length;

    const time = taskRows.length
        ? span(
              taskRows.map(row => row.start),
              taskRows.map(row => row.end)
          )
        : span(
              reports.map(report => report.results?.summary?.start),
              reports.map(report => report.results?.summary?.stop)
          );
    let headline;
    if (failedTests.length) {
        headline = `❌ **${number(failedTests.length)} of ${formatCount(totals.tests, "test")} failed** in ${failedPackages} of ${formatCount(entries.length, "package")}`;
    } else if (failedWithoutTests.length) {
        headline = `❌ **${formatCount(failedWithoutTests.length, "task")} failed** without a failed test, see the log below`;
    } else {
        headline = `✅ **All ${formatCount(totals.tests, "test")} passed** in ${formatCount(entries.length, "package")}`;
    }
    const facts = [
        formatDuration(time),
        ...(taskRows.length ? [`⚡ ${cached} of ${formatCount(taskRows.length, "package")} from cache`] : []),
        ...(flakyTests.length ? [`🔁 ${number(flakyTests.length)} flaky`] : []),
        ...(knownBugs ? [`🐞 ${formatCount(knownBugs, "known bug")} (\`test.fails\`)`] : [])
    ];

    const out = [
        `### ${title}`,
        "",
        `> ${headline} — ${facts.join(" · ")}`,
        "",
        "| Package | Result | Tests | Passed | Failed | Skipped | Flaky | Time |",
        "| :-- | :-: | --: | --: | --: | --: | --: | --: |",
        ...entries.map(({ name, row, stats, status, tests: ofPackage }) => {
            const duration = row ? row.end - row.start : ofPackage.reduce((sum, test) => sum + (test.duration ?? 0), 0);
            const counts =
                row?.status === "skipped" && !stats.tests
                    ? ["—", "—", "—", "—", "—"]
                    : [stats.tests, stats.passed, stats.failed, stats.skipped, stats.flaky].map(number);
            return `| ${cell(shortName(name))} | ${ICON[status]}${row?.cached ? " ⚡" : ""} | ${counts.join(" | ")} | ${formatDuration(duration)} |`;
        }),
        `| **Total** | ${failedPackages ? "❌" : "✅"} | **${number(totals.tests)}** | **${number(totals.passed)}** | **${number(totals.failed)}** | **${number(totals.skipped)}** | **${number(totals.flaky)}** | ${formatDuration(time)} |`
    ];

    if (failedTests.length) {
        out.push("", `#### ❌ Failed tests`, "");
        out.push(...failedTests.slice(0, MAX_FAILED_TESTS).map(failedTestDetails));
        if (failedTests.length > MAX_FAILED_TESTS) {
            out.push("", `… and ${failedTests.length - MAX_FAILED_TESTS} more in the job log.`);
        }
    }

    if (failedWithoutTests.length) {
        out.push("", "#### ❌ Failed without a failed test", "");
        for (const [index, row] of failedWithoutTests.entries()) {
            const log = index < MAX_LOGS && row.logFile ? readLog(row.logFile) : undefined;
            const body = log ? codeBlock(logTail(log)) : "See the job log for the output of this task.";
            out.push(
                details(
                    `<code>${shortName(row.package)}</code> · <code>${row.task}</code>`,
                    body,
                    failedWithoutTests.length <= 3
                )
            );
        }
    }

    if (flakyTests.length) {
        const list = flakyTests.map(
            test =>
                `- <code>${escapeHtml(shortName(packageOf(test) ?? ""))}</code> · ${escapeHtml(testTitle(test))} (${(test.retries ?? 0) === 1 ? "1 retry" : `${test.retries ?? 0} retries`})`
        );
        out.push("", details(`🔁 Flaky tests (${flakyTests.length}): passed after a retry`, list.join("\n")));
    }

    const extra = failedWithoutTests.length ? ` · ❌ ${formatCount(failedWithoutTests.length, "task")} failed` : "";
    return { markdown: out.join("\n"), details: statsLine(totals) + extra };
}
