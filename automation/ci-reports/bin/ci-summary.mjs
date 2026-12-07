#!/usr/bin/env node
// Writes the CI overview to the job summary and to --comment-file, and fails when any needed job failed,
// so this one job can gate the whole workflow.
// Usage: NEEDS='${{ toJSON(needs) }}' ci-summary --stage check="Static checks" --stage "e2e:e2e-report=E2E tests"
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { parseStage, renderCiSummary } from "../lib/ci-summary.mjs";
import { writeSummary } from "../lib/markdown.mjs";

const { values } = parseArgs({
    options: {
        stage: { type: "string", multiple: true, default: [] },
        "comment-file": { type: "string" }
    }
});

const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
const runUrl = GITHUB_RUN_ID ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}` : undefined;

const { markdown, failed, cancelled } = renderCiSummary({
    needs: JSON.parse(process.env.NEEDS ?? "{}"),
    stages: values.stage.map(parseStage),
    runUrl,
    sha: process.env.HEAD_SHA
});

writeSummary(markdown);
if (values["comment-file"]) {
    writeFileSync(values["comment-file"], markdown);
}
if (failed.length) {
    console.error(`Failed jobs: ${failed.join(", ")}`);
}
if (cancelled.length) {
    // A newer push cancels this run (cancel-in-progress); its own CI summary has the result for that commit.
    console.error(`Cancelled jobs: ${cancelled.join(", ")}`);
}
if (failed.length || cancelled.length) {
    process.exit(1);
}
