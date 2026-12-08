import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { stripVTControlCharacters } from "node:util";

/** Folder, inside each package, that holds its CTRF reports. Turbo caches it as a task output. */
export const REPORT_DIR = ".ctrf";

export const stripAnsi = stripVTControlCharacters;

/** A one-line description of a failure: its message up to the code frame or stack, without the "●" heading Jest adds. */
export function firstMessageLine(text) {
    const lines = stripAnsi(text)
        .split("\n")
        .map(line => line.trim());
    const stackStart = lines.findIndex(line => line.startsWith("at ") || /^>?\s*\d+\s*\|/.test(line));
    return lines
        .slice(0, stackStart === -1 ? undefined : stackStart)
        .filter(line => line && !line.startsWith("●"))
        .slice(0, 4)
        .join(" · ")
        .replace(/^Error: /, "");
}

export function findRepoRoot(start) {
    let dir = start;
    while (!existsSync(join(dir, "pnpm-workspace.yaml"))) {
        const parent = dirname(dir);
        if (parent === dir) {
            return start;
        }
        dir = parent;
    }
    return dir;
}

export function readPackageName(packageDir) {
    try {
        return JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8")).name ?? packageDir;
    } catch {
        return packageDir;
    }
}

/** Repo-relative path with forward slashes, which is what GitHub annotations and reports expect. */
export function repoPath(repoRoot, file) {
    return relative(repoRoot, file).split(sep).join("/");
}

/**
 * Builds a CTRF report (https://ctrf.io) from tests that already carry CTRF fields.
 * @param {{ tool: string, tests: object[], start: number, stop: number }} run
 */
export function createReport({ tool, tests, start, stop }) {
    const count = status => tests.filter(test => test.status === status).length;
    return {
        reportFormat: "CTRF",
        specVersion: "0.0.0",
        reportId: randomUUID(),
        timestamp: new Date(stop).toISOString(),
        generatedBy: "@mendix/ci-reports",
        results: {
            tool: { name: tool },
            summary: {
                tests: tests.length,
                passed: count("passed"),
                failed: count("failed"),
                pending: count("pending"),
                skipped: count("skipped"),
                other: count("other"),
                start,
                stop
            },
            tests
        }
    };
}

export function writeReport(packageDir, tier, report) {
    const file = join(packageDir, REPORT_DIR, `${tier}.json`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(report, null, 2));
    return file;
}
