#!/usr/bin/env node
// Writes the CI overview to the job summary and to --comment-file. Sets the `problems` output, naming the stages that
// failed or were cancelled; the workflow's next step fails the job on it. This script only fails when it can't report.
// Usage: NEEDS='${{ toJSON(needs) }}' ci-summary --stage check="Static checks" --stage "e2e:e2e-report=E2E tests"
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { parseStage, renderCiSummary } from "../lib/ci-summary.mjs";
import { setOutput, writeSummary } from "../lib/markdown.mjs";

const { values } = parseArgs({
    options: {
        stage: { type: "string", multiple: true, default: [] },
        "comment-file": { type: "string" }
    }
});

const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
const runUrl = GITHUB_RUN_ID ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}` : undefined;

const { markdown, problems } = renderCiSummary({
    needs: JSON.parse(process.env.NEEDS ?? "{}"),
    stages: values.stage.map(parseStage),
    runUrl,
    sha: process.env.HEAD_SHA
});

writeSummary(markdown);
if (values["comment-file"]) {
    writeFileSync(values["comment-file"], markdown);
}
setOutput("problems", problems);
console.log(problems || "All stages passed");
