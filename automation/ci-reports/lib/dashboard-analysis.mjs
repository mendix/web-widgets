// Checks the AI analysis before it reaches the public dashboard. The analysis read PR titles and test errors that
// anyone can write, so its output is treated as untrusted: only known fields are kept, every PR, package and test it
// names must be in the collected data, a cause needs the evidence the collector found, and links may only point to
// this repository. The page shows the result as plain text.
import { CAUSES } from "./dashboard.mjs";

const CREDENTIAL = /A(KI|SI)A[0-9A-Z]{16}|gh[opsu]_[A-Za-z0-9]{20,}|github_pat_|-----BEGIN [A-Z ]*PRIVATE KEY/;
// Stops at Markdown delimiters, so each URL is checked alone.
const URL = /(?:https?:)?\/\/[^\][\s()<>"'`]+|www\.[^\][\s()<>"'`]+/gi;
const ALLOWED_URL = /^https:\/\/github\.com\/mendix\/web-widgets(\/[^\s]*)?$/;
const SEVERITIES = ["info", "warning", "alert"];
const MAX = { headline: 200, text: 300, nextStep: 200, highlights: 5, prs: 60, recurring: 20 };

function clean(value, max) {
    if (typeof value !== "string") {
        return "";
    }
    const cleaned = value
        // eslint-disable-next-line no-control-regex -- control and bidi characters can hide text on the page
        .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, " ")
        .replace(URL, url => (ALLOWED_URL.test(url) ? url : "[link removed]"))
        .replace(/\s+/g, " ")
        .trim();
    return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned;
}

const recurringKey = item => `${item.stage}\u0000${item.package}\u0000${item.title}`;

/**
 * @param {object} status The dashboard data the analysis was made from.
 * @param {string | object | undefined} raw The structured output of the analysis.
 * @param {{ model?: string, generatedAt?: string }} meta
 * @returns {{ analysis: object | null, notes: string[] }} `analysis` is null when it can't be used at all; `notes` say
 * what was dropped or changed, and why.
 */
export function checkAnalysis(status, raw, meta = {}) {
    const notes = [];
    let output = raw;
    if (typeof raw === "string") {
        try {
            output = JSON.parse(raw);
        } catch {
            return { analysis: null, notes: ["The analysis is not valid JSON"] };
        }
    }
    if (!output || typeof output !== "object" || Array.isArray(output)) {
        return { analysis: null, notes: ["The analysis is empty"] };
    }
    if (CREDENTIAL.test(JSON.stringify(output))) {
        return { analysis: null, notes: ["The analysis contains something that looks like a credential"] };
    }

    const headline = clean(output.headline, MAX.headline);
    if (!headline) {
        return { analysis: null, notes: ["The analysis has no headline"] };
    }

    const highlights = (Array.isArray(output.highlights) ? output.highlights : [])
        .map(item => ({
            severity: SEVERITIES.includes(item?.severity) ? item.severity : "info",
            text: clean(item?.text, MAX.text)
        }))
        .filter(item => item.text)
        .slice(0, MAX.highlights);

    const failingPrs = new Map(
        status.prs.filter(pr => pr.state === "open" && pr.category === "failing").map(pr => [pr.number, pr])
    );
    const prs = [];
    for (const item of Array.isArray(output.prs) ? output.prs : []) {
        const pr = failingPrs.get(item?.number);
        if (!pr) {
            notes.push(`Dropped the analysis of PR ${JSON.stringify(item?.number)}: not a failing open PR`);
            continue;
        }
        if (prs.some(existing => existing.number === pr.number)) {
            notes.push(`Dropped a second analysis of PR #${pr.number}`);
            continue;
        }
        const summary = clean(item.summary, MAX.text);
        if (!summary) {
            notes.push(`Dropped the analysis of PR #${pr.number}: no summary`);
            continue;
        }
        let cause = CAUSES.includes(item.cause) ? item.cause : "unknown";
        if (!pr.supportedCauses.includes(cause)) {
            notes.push(`PR #${pr.number}: "${cause}" isn't supported by the collected facts, shown as "unknown"`);
            cause = "unknown";
        }
        prs.push({ number: pr.number, cause, summary, nextStep: clean(item.nextStep, MAX.nextStep) });
    }

    const known = new Map(status.recurring.map(item => [recurringKey(item), item]));
    const recurring = [];
    for (const item of Array.isArray(output.recurring) ? output.recurring : []) {
        const match = known.get(recurringKey({ stage: item?.stage, package: item?.package, title: item?.test }));
        const note = clean(item?.note, MAX.text);
        if (!match || !note) {
            notes.push(`Dropped a recurring failure that isn't in the collected data: ${clean(item?.test, 80)}`);
            continue;
        }
        if (recurring.some(existing => recurringKey(existing) === recurringKey(match))) {
            continue;
        }
        recurring.push({ stage: match.stage, package: match.package, title: match.title, note });
    }

    return {
        analysis: {
            model: meta.model ?? null,
            generatedAt: meta.generatedAt ?? new Date().toISOString(),
            headline,
            highlights,
            prs: prs.slice(0, MAX.prs),
            recurring: recurring.slice(0, MAX.recurring),
            dropped: notes.length
        },
        notes
    };
}
