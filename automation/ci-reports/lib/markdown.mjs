import { appendFileSync } from "node:fs";

export function formatDuration(ms) {
    if (!Number.isFinite(ms) || ms < 0) {
        return "—";
    }
    const seconds = Math.round(ms / 1000);
    if (seconds < 60) {
        return `${seconds}s`;
    }
    const minutes = Math.floor(seconds / 60);
    return minutes < 60 ? `${minutes}m ${seconds % 60}s` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export function formatCount(count, noun) {
    return `${count.toLocaleString("en-US")} ${noun}${count === 1 ? "" : "s"}`;
}

export function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Escapes text for a markdown table cell. */
export function cell(text) {
    return String(text).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

/** Text in a fenced block that its own content can't close. */
export function codeBlock(text, lang = "text") {
    const longestRun = Math.max(2, ...(text.match(/`+/g) ?? []).map(run => run.length));
    const fence = "`".repeat(longestRun + 1);
    return `${fence}${lang}\n${text}\n${fence}`;
}

export function details(summary, body, open = false) {
    return `<details${open ? " open" : ""}>\n<summary>${summary}</summary>\n\n${body}\n\n</details>`;
}

/**
 * Appends to the job summary on GitHub Actions; prints otherwise, for local runs.
 * Starts with a blank line: other steps' summaries don't always end with one, and a heading must start its own line.
 */
export function writeSummary(markdown) {
    if (process.env.GITHUB_STEP_SUMMARY) {
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n\n${markdown}\n`);
    } else {
        process.stdout.write(`${markdown}\n`);
    }
}

/** Sets a step output on GitHub Actions; ignored otherwise. */
export function setOutput(name, value) {
    if (process.env.GITHUB_OUTPUT) {
        appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${String(value).replace(/\r?\n/g, " ")}\n`);
    }
}
