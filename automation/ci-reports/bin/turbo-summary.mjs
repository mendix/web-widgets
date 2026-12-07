#!/usr/bin/env node
// Writes a per-package job summary from the turbo runs of this job (`turbo run ... --summarize`).
// Usage: turbo-summary --title "Static checks" --task lint --task verify
//        turbo-summary --title "Unit tests per package" --task test --ctrf unit   (adds each package's .ctrf/unit.json counts)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { REPORT_DIR } from "../lib/ctrf.mjs";
import { setOutput, writeSummary } from "../lib/markdown.mjs";
import { summarizeReports } from "../lib/stats.mjs";
import { collectTasks, renderTurboSummary } from "../lib/turbo.mjs";

const { values } = parseArgs({
    options: {
        title: { type: "string", default: "Turbo tasks" },
        task: { type: "string", multiple: true, default: [] },
        runs: { type: "string", default: ".turbo/runs" },
        ctrf: { type: "string" }
    }
});

const runFiles = existsSync(values.runs) ? readdirSync(values.runs).filter(file => file.endsWith(".json")) : [];
const runSummaries = runFiles.map(file => JSON.parse(readFileSync(join(values.runs, file), "utf8")));
const allRows = collectTasks(runSummaries);
const readLog = file => (existsSync(file) ? readFileSync(file, "utf8") : undefined);
const readTestStats = row => {
    const file = join(row.directory, REPORT_DIR, `${values.ctrf}.json`);
    return existsSync(file) ? summarizeReports([JSON.parse(readFileSync(file, "utf8"))]) : undefined;
};

const { markdown, details } = renderTurboSummary({
    title: values.title,
    allRows,
    taskNames: values.task,
    readLog,
    readTestStats: values.ctrf ? readTestStats : undefined
});
writeSummary(markdown);
setOutput("details", details);
