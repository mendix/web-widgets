#!/usr/bin/env node
// Writes the job summary of a test stage from CTRF reports, one row per package, and sets the `details` output for
// the CI summary. With --task, packages come from the turbo runs of this job too, so a package that failed without
// a test report (a type error, a dependency that didn't build) still shows up, with its log. With --json, it also
// writes the stage result as data, which the CI dashboard reads from the job's artifacts.
// Usage: test-summary --title "Unit tests" --reports "packages/*/*/.ctrf/unit.json" --task test [--json ci-stage/unit.json]
import { globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { setOutput, writeSummary } from "../lib/markdown.mjs";
import { buildStageSummary, renderTestSummary } from "../lib/test-summary.mjs";
import { collectTasks, readLog, readRunSummaries } from "../lib/turbo.mjs";

const { values } = parseArgs({
    options: {
        title: { type: "string", default: "Tests" },
        reports: { type: "string", multiple: true, default: [] },
        task: { type: "string", multiple: true, default: [] },
        runs: { type: "string", default: ".turbo/runs" },
        json: { type: "string" }
    }
});

const reports = values.reports
    .flatMap(pattern => globSync(pattern))
    .map(file => JSON.parse(readFileSync(file, "utf8")));
const allRows = values.task.length ? collectTasks(readRunSummaries(values.runs)) : [];

const { markdown, details } = renderTestSummary({
    title: values.title,
    reports,
    allRows,
    taskNames: values.task,
    readLog
});
writeSummary(markdown);
setOutput("details", details);
console.log(details);

if (values.json) {
    mkdirSync(dirname(values.json), { recursive: true });
    writeFileSync(values.json, JSON.stringify(buildStageSummary({ reports, allRows, taskNames: values.task })));
}
