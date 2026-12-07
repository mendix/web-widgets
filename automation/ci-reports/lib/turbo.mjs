import { stripAnsi } from "./ctrf.mjs";
import { cell, codeBlock, details, formatCount, formatDuration } from "./markdown.mjs";

const ICON = { passed: "✅", failed: "❌", skipped: "⏭️" };
const LOG_TAIL_LINES = 60;
const MAX_FAILURES_WITH_LOGS = 15;

function taskStatus(task) {
    const exitCode = task.execution?.exitCode;
    if (exitCode === 0) {
        return "passed";
    }
    return typeof exitCode === "number" ? "failed" : "skipped";
}

/**
 * Flattens turbo run summaries (`turbo run --summarize`) into one row per package and task.
 * A task that ran in more than one summary keeps its latest result.
 */
export function collectTasks(runSummaries) {
    const latest = new Map();
    for (const run of runSummaries) {
        for (const task of run.tasks ?? []) {
            const row = {
                id: task.taskId,
                task: task.task,
                package: task.package,
                directory: task.directory,
                status: taskStatus(task),
                cached: task.cache?.status === "HIT",
                start: task.execution?.startTime,
                end: task.execution?.endTime,
                logFile: task.logFile
            };
            const previous = latest.get(row.id);
            if (!previous || (row.start ?? 0) >= (previous.start ?? 0)) {
                latest.set(row.id, row);
            }
        }
    }
    return [...latest.values()].sort((a, b) => a.package.localeCompare(b.package) || a.task.localeCompare(b.task));
}

/** The end of a task log, without colors and without workflow commands such as `::error`, which repeat the output. */
export function logTail(log, lines = LOG_TAIL_LINES) {
    const all = stripAnsi(log)
        .trimEnd()
        .split("\n")
        .filter(line => !line.startsWith("::"));
    const tail = all.slice(-lines).join("\n");
    return all.length > lines ? `… ${all.length - lines} earlier lines in the job log\n${tail}` : tail;
}

function statusTable(rows, tasks, packages) {
    const statusOf = (pkg, task) => rows.find(row => row.package === pkg && row.task === task);
    return [
        `| Package | ${tasks.map(task => `\`${task}\``).join(" | ")} |`,
        `| :-- | ${tasks.map(() => ":-:").join(" | ")} |`,
        ...packages.map(pkg => {
            const cells = tasks.map(task => {
                const row = statusOf(pkg, task);
                return row ? `${ICON[row.status]}${row.cached ? " ⚡" : ""}` : "—";
            });
            return `| ${cell(pkg)} | ${cells.join(" | ")} |`;
        })
    ].join("\n");
}

/** One row per package with its test counts, failing packages first. */
function testTable(rows, readTestStats) {
    const withStats = rows.map(row => ({ row, stats: readTestStats(row) }));
    const failing = ({ row, stats }) => row.status === "failed" || (stats?.failed ?? 0) > 0;
    withStats.sort((a, b) => Number(failing(b)) - Number(failing(a)));
    const number = value => (value ? value.toLocaleString("en-US") : "·");
    return [
        "| Package | Result | Tests | Passed ✅ | Failed ❌ | Skipped ⏭️ | Flaky 🔁 |",
        "| :-- | :-: | --: | --: | --: | --: | --: |",
        ...withStats.map(({ row, stats }) => {
            const counts = stats
                ? [stats.tests, stats.passed, stats.failed, stats.skipped, stats.flaky].map(number)
                : ["—", "—", "—", "—", "—"];
            return `| ${cell(row.package)} | ${ICON[row.status]}${row.cached ? " ⚡" : ""} | ${counts.join(" | ")} |`;
        })
    ].join("\n");
}

/**
 * The table covers `taskNames` (all tasks when empty). Failures list every failed task, so a dependency's
 * `build` that failed shows up instead of hiding behind "not run".
 * With `readTestStats`, the package table shows the test counts of each package instead of a task matrix.
 * @param {{
 *   title: string,
 *   allRows: ReturnType<typeof collectTasks>,
 *   taskNames?: string[],
 *   readLog: (file: string) => string | undefined,
 *   readTestStats?: (row: ReturnType<typeof collectTasks>[number]) => ReturnType<typeof import("./stats.mjs").summarizeReports> | undefined
 * }} input
 * @returns {{ markdown: string, details: string, failed: number }}
 */
export function renderTurboSummary({ title, allRows, taskNames = [], readLog, readTestStats }) {
    const rows = taskNames.length ? allRows.filter(row => taskNames.includes(row.task)) : allRows;
    const tasks = [...new Set(rows.map(row => row.task))];
    const packages = [...new Set(rows.map(row => row.package))];
    const failed = allRows.filter(row => row.status === "failed");
    const cached = rows.filter(row => row.cached).length;
    const starts = rows.map(row => row.start).filter(Number.isFinite);
    const ends = rows.map(row => row.end).filter(Number.isFinite);
    const wallTime = starts.length ? formatDuration(Math.max(...ends) - Math.min(...starts)) : "—";
    const taskList = tasks.map(task => `\`${task}\``).join(", ");

    if (!rows.length && !failed.length) {
        const text = "No affected packages: nothing to run.";
        return { markdown: `### ${title}\n\n> ⏭️ ${text}`, details: text, failed: 0 };
    }

    const headline = failed.length
        ? `> ❌ **${formatCount(failed.length, "task")} failed** in ${formatCount(new Set(failed.map(row => row.package)).size, "package")}`
        : `> ✅ **${taskList} passed** in ${formatCount(packages.length, "package")}`;
    const out = [
        `### ${title}`,
        "",
        `${headline} — ${wallTime} · ⚡ ${cached} of ${formatCount(rows.length, "task")} from cache`,
        "",
        "| Task | Packages | Passed ✅ | Failed ❌ | Not run ⏭️ | From cache ⚡ |",
        "| :-- | --: | --: | --: | --: | --: |",
        ...tasks.map(task => {
            const ofTask = rows.filter(row => row.task === task);
            const count = status => ofTask.filter(row => row.status === status).length;
            return `| \`${task}\` | ${ofTask.length} | ${count("passed")} | ${count("failed")} | ${count("skipped")} | ${ofTask.filter(row => row.cached).length} |`;
        })
    ];

    if (failed.length) {
        out.push("", "#### ❌ Failures", "");
        for (const [index, row] of failed.entries()) {
            const log = index < MAX_FAILURES_WITH_LOGS && row.logFile ? readLog(row.logFile) : undefined;
            const body = log ? codeBlock(logTail(log)) : "See the job log for the output of this task.";
            out.push(details(`<code>${row.package}</code> · <code>${row.task}</code>`, body, failed.length <= 3), "");
        }
    }

    const packageTable = readTestStats ? testTable(rows, readTestStats) : statusTable(rows, tasks, packages);
    out.push("", details(`📦 All packages (${packages.length}) — ⚡ from cache`, packageTable));

    const detailsText = failed.length
        ? `${formatCount(failed.length, "task")} failed · ${formatCount(packages.length, "package")}`
        : `${formatCount(packages.length, "package")} · ⚡ ${cached} cached`;
    return { markdown: out.join("\n"), details: detailsText, failed: failed.length };
}
