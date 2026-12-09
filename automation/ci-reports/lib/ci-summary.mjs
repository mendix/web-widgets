import { cell } from "./markdown.mjs";

const RESULT_ICON = { success: "✅", failure: "❌", cancelled: "🚫", skipped: "⏭️" };
const FALLBACK_DETAIL = { skipped: "Not run", cancelled: "Cancelled" };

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
 * @returns {{ markdown: string, failed: string[], cancelled: string[], problems: string }} The needed jobs that failed,
 * and that were cancelled, listed as a stage or not. `problems` names them in one line, empty when all passed.
 */
export function renderCiSummary({ needs, stages, runUrl, sha }) {
    const jobsWith = result =>
        Object.entries(needs)
            .filter(([, need]) => need.result === result)
            .map(([job]) => job);
    const failed = jobsWith("failure");
    const cancelled = jobsWith("cancelled");
    const listed = new Set(stages.map(stage => stage.job));
    const unlisted = [...failed, ...cancelled]
        .filter(job => !listed.has(job))
        .map(job => ({ job, detailsJob: job, label: `\`${job}\`` }));

    const rows = [...stages, ...unlisted].map(stage => {
        const result = needs[stage.job]?.result ?? "skipped";
        const detail = needs[stage.detailsJob]?.outputs?.details || FALLBACK_DETAIL[result] || "";
        return `| ${RESULT_ICON[result] ?? "❔"} | ${cell(stage.label)} | ${cell(detail)} |`;
    });

    const labelOf = job => stages.find(stage => stage.job === job)?.label ?? job;
    const problems = [
        ...failed.map(job => `${labelOf(job)} failed`),
        ...cancelled.map(job => `${labelOf(job)} was cancelled`)
    ].join("; ");

    const stageCount = count => (count === 1 ? "1 stage" : `${count} stages`);
    const headlineParts = [
        ...(failed.length ? [`❌ **${stageCount(failed.length)} failed**`] : []),
        ...(cancelled.length ? [`🚫 **${stageCount(cancelled.length)} cancelled**`] : [])
    ];
    const headline = headlineParts.length ? headlineParts.join(" · ") : "✅ **All stages passed**";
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
        failed,
        cancelled,
        problems
    };
}
