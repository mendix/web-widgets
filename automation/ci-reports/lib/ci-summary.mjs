import { cell } from "./markdown.mjs";

const RESULT_ICON = { success: "✅", failure: "❌", cancelled: "🚫", skipped: "⏭️" };
const FAILING_RESULTS = new Set(["failure", "cancelled"]);

/**
 * Parses `job=Label` or `job:detailsJob=Label`. The details job is the one whose `details` output describes the stage,
 * for stages whose results are collected by a separate report job (E2E chunks and their report).
 */
export function parseStage(spec) {
    const separator = spec.indexOf("=");
    if (separator < 1) {
        throw new Error(`Invalid stage "${spec}", expected job=Label or job:detailsJob=Label`);
    }
    const [job, detailsJob = job] = spec.slice(0, separator).split(":");
    return { job, detailsJob, label: spec.slice(separator + 1) };
}

/**
 * @param {{ needs: Record<string, { result: string, outputs?: Record<string, string> }>, stages: ReturnType<typeof parseStage>[], runUrl?: string, sha?: string }} input
 * @returns {{ markdown: string, failed: string[] }} `failed` lists every needed job that failed or was cancelled, listed as a stage or not.
 */
export function renderCiSummary({ needs, stages, runUrl, sha }) {
    const failed = Object.entries(needs)
        .filter(([, need]) => FAILING_RESULTS.has(need.result))
        .map(([job]) => job);
    const listed = new Set(stages.map(stage => stage.job));
    const unlisted = failed.filter(job => !listed.has(job)).map(job => ({ job, detailsJob: job, label: `\`${job}\`` }));

    const rows = [...stages, ...unlisted].map(stage => {
        const result = needs[stage.job]?.result ?? "skipped";
        const detail = needs[stage.detailsJob]?.outputs?.details || (result === "skipped" ? "Not run" : "");
        return `| ${RESULT_ICON[result] ?? "❔"} | ${cell(stage.label)} | ${cell(detail)} |`;
    });

    const headline = failed.length
        ? `❌ **${failed.length === 1 ? "1 stage" : `${failed.length} stages`} failed**`
        : "✅ **All stages passed**";
    const commit = sha ? ` for ${sha.slice(0, 7)}` : "";
    const link = runUrl
        ? `\n\n📊 Test reports, failures and logs per package are in the [run summary](${runUrl}).`
        : "";

    return {
        markdown: [
            `## CI summary${commit}`,
            "",
            `> ${headline}`,
            "",
            "| | Stage | Result |",
            "| :-: | :-- | :-- |",
            ...rows
        ]
            .join("\n")
            .concat(link),
        failed
    };
}
