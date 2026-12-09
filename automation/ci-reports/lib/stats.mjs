import { formatCount } from "./markdown.mjs";

const PACKAGE_DIR = /(?:^|\/)packages\/[^/]+\/([^/]+)\//;

/**
 * The package a test belongs to: the name our Jest and Vitest reporters record, else the package folder in its file
 * path (Playwright), else its suite.
 */
export function packageOf(test) {
    return (
        test.extra?.package ??
        test.filePath?.match(PACKAGE_DIR)?.[1] ??
        (typeof test.suite === "string" ? test.suite : undefined)
    );
}

/**
 * A test's name with its describe blocks, e.g. "Badge › renders". playwright-ctrf-json-reporter 0.3 reports the name
 * alone and the path in `suite`, as [project, spec file, ...describe blocks]; our reporters already include them.
 */
export function testTitle(test) {
    if (!Array.isArray(test.suite)) {
        return test.name;
    }
    const specFile = test.suite.findIndex(part => /\.(spec|test)\.[cm]?[jt]sx?$/.test(part));
    return [...test.suite.slice(specFile + 1), test.name].join(" › ");
}

/** Totals across CTRF reports, counting flaky tests and the packages they come from. */
export function summarizeReports(reports) {
    const tests = reports.flatMap(report => report.results?.tests ?? []);
    const count = status => tests.filter(test => test.status === status).length;
    return {
        tests: tests.length,
        passed: count("passed"),
        failed: count("failed"),
        skipped: count("skipped") + count("pending") + count("other"),
        flaky: tests.filter(test => test.flaky).length,
        packages: new Set(tests.map(packageOf).filter(Boolean)).size
    };
}

/** One line for the CI overview, e.g. "1,204 tests in 31 packages · ✅ 1,200 · ❌ 2 · ⏭️ 2 · 🔁 1". */
export function statsLine(stats) {
    if (!stats.tests) {
        return "No tests ran";
    }
    const parts = [
        `${formatCount(stats.tests, "test")}${stats.packages > 1 ? ` in ${formatCount(stats.packages, "package")}` : ""}`,
        `✅ ${stats.passed.toLocaleString("en-US")}`
    ];
    if (stats.failed) {
        parts.push(`❌ ${stats.failed.toLocaleString("en-US")}`);
    }
    if (stats.skipped) {
        parts.push(`⏭️ ${stats.skipped.toLocaleString("en-US")}`);
    }
    if (stats.flaky) {
        parts.push(`🔁 ${stats.flaky.toLocaleString("en-US")} flaky`);
    }
    return parts.join(" · ");
}
