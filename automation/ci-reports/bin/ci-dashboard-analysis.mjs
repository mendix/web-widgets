#!/usr/bin/env node
// Adds the AI analysis to the dashboard data, after checking it (lib/dashboard-analysis.mjs). The analysis comes from
// ANALYSIS, the structured output of the analysis job, whose result is in ANALYZE_RESULT. When the analysis is
// missing or rejected, the page says so and shows the rest of the data.
// Usage: ci-dashboard-analysis --status dashboard/status.json --out dashboard/ci/status.json
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { checkAnalysis } from "../lib/dashboard-analysis.mjs";
import { needsAnalysis } from "../lib/dashboard.mjs";
import { writeSummary } from "../lib/markdown.mjs";

const { values } = parseArgs({
    options: {
        status: { type: "string", default: "dashboard/status.json" },
        out: { type: "string", default: "dashboard/ci/status.json" }
    }
});

const status = JSON.parse(readFileSync(values.status, "utf8"));
const { ANALYSIS: raw = "", ANALYZE_RESULT: result = "", CLAUDE_MODEL: model } = process.env;
status.analysis = null;

let notes = [];
if (!needsAnalysis(status)) {
    status.analysisNote = "No open PR is failing and main is green: nothing to analyze.";
} else if (!raw.trim()) {
    status.analysisNote = `AI analysis unavailable: the analysis job ${result === "success" ? "returned nothing" : `ended with "${result || "unknown"}"`}.`;
} else {
    const checked = checkAnalysis(status, raw, { model, generatedAt: new Date().toISOString() });
    notes = checked.notes;
    status.analysis = checked.analysis;
    if (!checked.analysis) {
        status.analysisNote = `AI analysis unavailable: ${notes[0]}.`;
    }
}

mkdirSync(dirname(values.out), { recursive: true });
writeFileSync(values.out, JSON.stringify(status));

const lines = [
    "### CI dashboard",
    "",
    status.analysis
        ? `AI analysis: ${status.analysis.prs.length} PRs, ${status.analysis.recurring.length} recurring failures`
        : (status.analysisNote ?? ""),
    ...(notes.length ? ["", "Checks of the analysis:", ...notes.map(note => `- ${note}`)] : [])
];
writeSummary(lines.join("\n"));
