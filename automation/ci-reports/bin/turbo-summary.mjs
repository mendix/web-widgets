#!/usr/bin/env node
// Writes a per-package job summary from the turbo runs of this job (`turbo run ... --summarize`).
// Usage: turbo-summary --title "Static checks" --task lint --task verify
import { parseArgs } from "node:util";
import { setOutput, writeSummary } from "../lib/markdown.mjs";
import { collectTasks, readLog, readRunSummaries, renderTurboSummary } from "../lib/turbo.mjs";

const { values } = parseArgs({
    options: {
        title: { type: "string", default: "Turbo tasks" },
        task: { type: "string", multiple: true, default: [] },
        runs: { type: "string", default: ".turbo/runs" }
    }
});

const allRows = collectTasks(readRunSummaries(values.runs));
const { markdown, details } = renderTurboSummary({ title: values.title, allRows, taskNames: values.task, readLog });
writeSummary(markdown);
setOutput("details", details);
